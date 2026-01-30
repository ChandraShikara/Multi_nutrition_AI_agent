from astrapy import DataAPIClient
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

ASTRA_DB_APPLICATION_TOKEN = os.getenv("ASTRA_DB_APPLICATION_TOKEN")
ASTRA_DB_API_ENDPOINT = os.getenv("ASTRA_DB_API_ENDPOINT")

if not ASTRA_DB_APPLICATION_TOKEN or not ASTRA_DB_API_ENDPOINT:
    raise ValueError("Astra DB environment variables not loaded")

# Initialize client
client = DataAPIClient(ASTRA_DB_APPLICATION_TOKEN)
database = client.get_database(ASTRA_DB_API_ENDPOINT)

# ⚠️ IMPORTANT:
# All collections MUST be created manually in Astra DB UI
# Python code should ONLY open existing collections

# Vector-enabled collection (created in UI)
knowledge_base_collection = database.get_collection("knowledge_base")

# Normal collections (created in UI)
user_profile_collection = database.get_collection("user_profile")
nutrition_logs_collection = database.get_collection("nutrition_logs")
