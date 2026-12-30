
import os
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

BASE_DIR = Path(__file__).resolve().parents[1]

CREDENTIALS_FILE = BASE_DIR / "credentials.json"
TOKEN_FILE = BASE_DIR / "token.json"

SCOPES = ["https://www.googleapis.com/auth/drive.readonly"]


def get_drive_service():
    """Authenticate with Google and return a Drive API service."""

    creds = None

    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(
            str(TOKEN_FILE), SCOPES
        )

    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())

    if not creds or not creds.valid:
        if not CREDENTIALS_FILE.exists():
            raise FileNotFoundError(
                "credentials.json is missing from the backend folder."
            )

        flow = InstalledAppFlow.from_client_secrets_file(
            str(CREDENTIALS_FILE), SCOPES
        )

        creds = flow.run_local_server(port=0)

    TOKEN_FILE.write_text(creds.to_json())

    return build("drive", "v3", credentials=creds)


def list_drive_files(service, folder_id):
    """List all files recursively inside a Google Drive folder."""

    files = []

    def scan_folder(current_folder_id):
        page_token = None

        while True:
            response = service.files().list(
                q=f"'{current_folder_id}' in parents and trashed = false",
                fields="nextPageToken, files(id, name, mimeType, modifiedTime, size, md5Checksum)",
                pageToken=page_token,
                pageSize=100
            ).execute()

            for file in response.get("files", []):
                if file["mimeType"] == "application/vnd.google-apps.folder":
                    scan_folder(file["id"])
                else:
                    files.append(file)

            page_token = response.get("nextPageToken")
            if not page_token:
                break

    scan_folder(folder_id)
    return files

def download_file_content(service, file_metadata):
    """Download a Drive file or export a Google Doc as text."""

    file_id = file_metadata["id"]
    mime_type = file_metadata["mimeType"]

    if mime_type == "application/vnd.google-apps.document":
        return service.files().export_media(
            fileId=file_id,
            mimeType="text/plain"
        ).execute()

    if mime_type in ["application/pdf", "text/plain"]:
        return service.files().get_media(
            fileId=file_id
        ).execute()

    raise ValueError(f"Unsupported file type: {mime_type}")

