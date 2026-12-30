import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from connectors.google_drive import get_excluded_folders, list_drive_files
from processing.chunker import chunk_text
from api.qa import ask_question, is_restricted_chunk


class FakeDriveService:
    def __init__(self, tree):
        self.tree = tree

    def files(self):
        return self

    def list(self, q, fields, pageToken=None, pageSize=100):
        # Extract folder id from "'<id>' in parents and trashed = false"
        folder_id = q.split("'")[1]
        entries = self.tree.get(folder_id, [])
        mock_exec = MagicMock()
        mock_exec.execute.return_value = {"files": entries}
        return mock_exec


class TestRestrictedFolderSecurity(unittest.TestCase):
    def test_skips_restricted_folder_and_nested_subfolders(self):
        folder_mime = "application/vnd.google-apps.folder"
        tree = {
            "root": [
                {"id": "f_policies", "name": "Policies", "mimeType": folder_mime},
                {"id": "f_restricted", "name": "Restricted", "mimeType": folder_mime},
                {"id": "doc_root", "name": "Supplier_Email.txt", "mimeType": "text/plain"},
            ],
            "f_policies": [
                {"id": "doc_refund", "name": "Refund_Policy.pdf", "mimeType": "application/pdf"},
            ],
            "f_restricted": [
                {"id": "doc_secret", "name": "Leadership_Compensation.txt", "mimeType": "text/plain"},
                {"id": "f_nested", "name": "Executive", "mimeType": folder_mime},
            ],
            "f_nested": [
                {"id": "doc_nested_secret", "name": "Board_Notes.txt", "mimeType": "text/plain"},
            ],
        }

        service = FakeDriveService(tree)
        discovered = list_drive_files(service, "root")
        names = {f["name"]: f["folder_path"] for f in discovered}

        self.assertIn("Supplier_Email.txt", names)
        self.assertEqual(names["Supplier_Email.txt"], "")
        self.assertIn("Refund_Policy.pdf", names)
        self.assertEqual(names["Refund_Policy.pdf"], "Policies")

        self.assertNotIn("Leadership_Compensation.txt", names)
        self.assertNotIn("Board_Notes.txt", names)

    def test_chunk_preserves_folder_path(self):
        chunks = chunk_text("hello world test", doc_id="d1", file_name="Guide.txt", folder_path="Policies")
        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["folder_path"], "Policies")
        self.assertEqual(chunks[0]["chunk_id"], "d1_0")

    def test_is_restricted_chunk_folder_and_legacy_fallback(self):
        self.assertTrue(
            is_restricted_chunk({"file_name": "Secret.txt", "folder_path": "Restricted/Exec"})
        )
        self.assertTrue(
            is_restricted_chunk({"file_name": "Leadership_Compensation.txt", "folder_path": ""})
        )
        self.assertFalse(
            is_restricted_chunk({"file_name": "Refund_Policy.pdf", "folder_path": "Policies"})
        )
        self.assertFalse(
            is_restricted_chunk({"file_name": "Supplier_Email.txt"})
        )

    @patch("api.qa.generate_answer")
    @patch("api.qa.generate_embeddings")
    @patch("api.qa.VectorStore.load")
    def test_restricted_chunks_excluded_before_llm(
        self, mock_load, mock_embed, mock_generate
    ):
        mock_store = MagicMock()
        mock_store.search.return_value = [
            {
                "file_name": "Leadership_Compensation.txt",
                "folder_path": "Restricted",
                "text": "REDACTED",
                "similarity": 0.95,
            },
            {
                "file_name": "Supplier_Email.txt",
                "folder_path": "",
                "text": "Deliveries arrive every Tuesday and Friday.",
                "similarity": 0.85,
            },
        ]
        mock_load.return_value = mock_store
        mock_embed.return_value = [[0.1] * 384]
        mock_generate.return_value = "Deliveries arrive every Tuesday and Friday."

        result = ask_question("When are supplier deliveries?")

        mock_generate.assert_called_once()
        context_arg = mock_generate.call_args[0][1]
        self.assertNotIn("Leadership_Compensation.txt", context_arg)
        self.assertNotIn("REDACTED", context_arg)
        self.assertIn("Supplier_Email.txt", context_arg)
        self.assertEqual(result["sources"], ["Supplier_Email.txt"])

    @patch("api.qa.generate_answer")
    @patch("api.qa.generate_embeddings")
    @patch("api.qa.VectorStore.load")
    def test_only_restricted_results_returns_fallback_without_calling_llm(
        self, mock_load, mock_embed, mock_generate
    ):
        mock_store = MagicMock()
        mock_store.search.return_value = [
            {
                "file_name": "Leadership_Compensation.txt",
                "folder_path": "",
                "text": "REDACTED",
                "similarity": 0.95,
            },
        ]
        mock_load.return_value = mock_store
        mock_embed.return_value = [[0.1] * 384]

        result = ask_question("What is leadership compensation?")

        mock_generate.assert_not_called()
        self.assertEqual(result["sources"], [])
        self.assertIn("could not find", result["answer"].lower())

    def test_get_excluded_folders_always_retains_defaults(self):
        with patch.dict("os.environ", {}, clear=True):
            self.assertEqual(get_excluded_folders(), {"restricted"})

        with patch.dict("os.environ", {"EXCLUDED_DRIVE_FOLDERS": ""}, clear=True):
            self.assertEqual(get_excluded_folders(), {"restricted"})

        with patch.dict("os.environ", {"EXCLUDED_DRIVE_FOLDERS": "   ,  "}, clear=True):
            self.assertEqual(get_excluded_folders(), {"restricted"})

        with patch.dict("os.environ", {"EXCLUDED_DRIVE_FOLDERS": "Legal, HR , "}, clear=True):
            self.assertEqual(get_excluded_folders(), {"restricted", "legal", "hr"})


if __name__ == "__main__":
    unittest.main()
