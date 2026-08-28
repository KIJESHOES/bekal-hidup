const serverless = require('serverless-http');

const { app } = require('../../src/index');
const { initDatabase } = require('../../src/db');

const expressHandler = serverless(app);

let databaseReady;

exports.handler = async (event, context) => {
    context.callbackWaitsForEmptyEventLoop = false;

    if (!databaseReady) {
        databaseReady = initDatabase();
    }

    await databaseReady;

    return expressHandler(event, context);
};