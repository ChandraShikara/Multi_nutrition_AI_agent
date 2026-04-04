from astrapy import DataAPIClient
from dotenv import load_dotenv
import os

load_dotenv()

ASTRA_DB_APPLICATION_TOKEN = os.getenv("ASTRA_DB_APPLICATION_TOKEN")
ASTRA_DB_API_ENDPOINT      = os.getenv("ASTRA_DB_API_ENDPOINT")

if not ASTRA_DB_APPLICATION_TOKEN or not ASTRA_DB_API_ENDPOINT:
    raise ValueError("Astra DB environment variables not set in .env")

client   = DataAPIClient(ASTRA_DB_APPLICATION_TOKEN)
database = client.get_database(ASTRA_DB_API_ENDPOINT)

# ──────────────────────────────────────────────────────────
# IMPORTANT: Create ALL of these collections in Astra UI
# before running the server.
#
# Go to: astra.datastax.com → your database → Data Explorer
# → Create Collection (regular, non-vector) for each:
#
#   ✅ users
#   ✅ user_profiles
#   ✅ nutrition_logs
#   ✅ knowledge_base
#
# ──────────────────────────────────────────────────────────
users_collection          = database.get_collection("users")
user_profile_collection   = database.get_collection("user_profiles")
nutrition_logs_collection = database.get_collection("nutrition_logs")
knowledge_base_collection = database.get_collection("knowledge_base")