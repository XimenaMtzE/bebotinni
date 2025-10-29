const { MongoClient } = require('mongodb');
const uri = "mongodb+srv://bebootinni-cluster:ximenamartinezescobar@bebootinni-cluster.jsehkjq.mongodb.net/?appName=bebootinni-cluster"; // Cambia por Render después
let db;
async function connectDB() {
  const client = new MongoClient(uri);
  await client.connect();
  db = client.db('bebootinni');
  // Insertar productos de ejemplo si no existen
}
function getDB() {
  return db;
}
module.exports = { connectDB, getDB };