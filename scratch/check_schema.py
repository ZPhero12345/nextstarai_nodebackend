import pymysql
import os
from dotenv import load_dotenv
import re

load_dotenv()
db_url = os.getenv("DATABASE_URL")
m = re.match(r"mysql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)", db_url)
user, password, host, port, database = m.groups()

conn = pymysql.connect(
    host=host, port=int(port),
    user=user, password=password,
    database=database
)
try:
    with conn.cursor() as cur:
        cur.execute("DESCRIBE output_model")
        for row in cur.fetchall():
            print(row)
finally:
    conn.close()
