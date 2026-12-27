"""Run against local PostgreSQL via PGHOST (Unix socket), using temporary data only."""
import os
import subprocess
from pathlib import Path

assert os.environ['PGHOST'].startswith('/')
source = (Path(__file__).parents[1] / 'internal/repositories/repository.go').read_text()
query = source.split('func (r *PostgresRepository) ListOwnRequests(')[1].split('`')[1]
sql = f"""
CREATE TEMP TABLE prayer_requests (id int, author_id int, title text, body text, status text, created_at date, deleted_at date, answered_at date, visibility text);
INSERT INTO prayer_requests SELECT i,1,'A','body','ACTIVE',current_date,NULL,NULL,'PRIVATE' FROM generate_series(1,55) i;
INSERT INTO prayer_requests VALUES (56,2,'B','body','ACTIVE',current_date,NULL,NULL,'PRIVATE'),(57,1,'deleted','body','ACTIVE',current_date,current_date,NULL,'PUBLIC');
UPDATE prayer_requests SET status='ARCHIVED' WHERE id=1;
PREPARE own(int,boolean,int,int) AS {query};
EXECUTE own(1,false,21,0);
EXECUTE own(1,false,21,40);
UPDATE prayer_requests SET answered_at=current_date WHERE id=1;
EXECUTE own(1,true,21,0);
EXECUTE own(1,false,21,40);
UPDATE prayer_requests SET answered_at=NULL WHERE id=1;
EXECUTE own(1,true,21,0);
EXECUTE own(1,false,21,54);
EXECUTE own(2,false,21,0);
"""
result = subprocess.check_output(['psql','-XqAt','-v','ON_ERROR_STOP=1','-d','postgres'], input=sql, text=True)
ids = [int(row.split('|')[0]) for row in result.splitlines()]
assert ids == [*range(55,34,-1),*range(15,0,-1),1,*range(15,1,-1),1,56], ids
print('OK: pagination, owner, deletion, moderation, answer and undo')
