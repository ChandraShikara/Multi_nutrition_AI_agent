
from Db import users_collection, user_profile_collection, nutrition_logs_collection, knowledge_base_collection


def clear(name, collection):
    try:
        collection.delete_many({})
        print(f"  ✅  {name} — cleared")
    except Exception as e:
        print(f"  ❌  {name} — failed: {e}")


print("\n🗑  Clearing all Astra DB collections...\n")

clear("users",           users_collection)
clear("user_profiles",   user_profile_collection)
clear("nutrition_logs",  nutrition_logs_collection)
clear("knowledge_base",  knowledge_base_collection)

print("\n✅  Done. All collections are empty. You can start fresh.\n")