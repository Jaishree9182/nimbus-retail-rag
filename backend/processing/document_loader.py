
import fitz


def extract_text(file_metadata, content):
    """Extract readable text from PDF and TXT/Google Docs content."""

    name = file_metadata["name"]
    mime_type = file_metadata["mimeType"]

    try:
        # PDF extraction
        if mime_type == "application/pdf":
            pdf = fitz.open(stream=content, filetype="pdf")

            pages = []
            for page in pdf:
                pages.append(page.get_text())

            pdf.close()
            text = "\n".join(pages)

        # TXT and exported Google Docs
        elif mime_type in [
            "text/plain",
            "application/vnd.google-apps.document"
        ]:
            try:
                text = content.decode("utf-8")
            except UnicodeDecodeError:
                text = content.decode("latin-1")

        else:
            return {
                "status": "unsupported",
                "text": "",
                "error": f"Unsupported file type: {mime_type}"
            }

        # Clean extracted text
        text = "\n".join(
            line.strip() for line in text.splitlines() if line.strip()
        )

        if not text:
            return {
                "status": "empty",
                "text": "",
                "error": "No readable text found. The PDF may be scanned."
            }

        return {
            "status": "success",
            "text": text,
            "error": None
        }

    except Exception as e:
        return {
            "status": "error",
            "text": "",
            "error": str(e)
        }
