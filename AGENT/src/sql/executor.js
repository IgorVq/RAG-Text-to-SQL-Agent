import { withDatabricksSession, runQuery } from '../databricks/client.js';
export async function executeSql(sql) {
  return withDatabricksSession((session) => runQuery(session, sql));
}
