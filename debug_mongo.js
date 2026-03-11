const dns = require('dns').promises;

async function main() {
    console.log("Testing DNS resolution...");
    try {
        const srv = await dns.resolveSrv('_mongodb._tcp.cluster0.amyzo0a.mongodb.net');
        console.log("SRV Records:", JSON.stringify(srv, null, 2));
        
        const txt = await dns.resolveTxt('cluster0.amyzo0a.mongodb.net');
        console.log("TXT Records:", JSON.stringify(txt, null, 2));
    } catch (err) {
        console.error("DNS Resolution failed:", err);
    }

    const { MongoClient } = require('mongodb');
    const uri = "mongodb+srv://kk3163019_db_user:zYfnXpVRNOUNuYmw@cluster0.amyzo0a.mongodb.net/?appName=Cluster0";
    const client = new MongoClient(uri);

    try {
        console.log("Connecting to MongoDB Atlas...");
        await client.connect();
        console.log("Connected successfully!");
        const databasesList = await client.db().admin().listDatabases();
        console.log("Databases:");
        databasesList.databases.forEach(db => console.log(` - ${db.name}`));
    } catch (e) {
        console.error("Connection failed:");
        console.error(e);
    } finally {
        await client.close();
    }
}

main().catch(console.error);
