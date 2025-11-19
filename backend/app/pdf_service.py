import PyPDF2
from io import BytesIO


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    try:
        pdf_file = BytesIO(pdf_bytes)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        raise Exception(f"Error extracting text from PDF: {str(e)}")


def extract_text_from_markdown(md_bytes: bytes) -> str:
    try:
        text = md_bytes.decode('utf-8')
        return text.strip()
    except UnicodeDecodeError:
        try:
            text = md_bytes.decode('latin-1')
            return text.strip()
        except Exception as e:
            raise Exception(f"Error decoding markdown file: {str(e)}")
    except Exception as e:
        raise Exception(f"Error extracting text from markdown: {str(e)}")

