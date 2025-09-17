require('dotenv').config();
const axios = require('axios');

const SCW_SECRET_KEY = process.env.SCW_SECRET_KEY;
const SCW_PROJECT_ID = process.env.SCW_PROJECT_ID;
const SCW_REGION = process.env.SCW_REGION;

const BASE_URL = `https://api.scaleway.com/secret-manager/v1beta1/regions/${SCW_REGION}`;

const headers = {
    'X-Auth-Token': SCW_SECRET_KEY,
    'Content-Type': 'application/json',
};

// Create a secret
async function createSecret(name, type = 'opaque', path = '/') {
    const res = await axios.post(
        `${BASE_URL}/secrets`,
        { name, project_id: SCW_PROJECT_ID, type, path },
        { headers }
    );
    return res.data;
}

// Add a version to a secret
async function addSecretVersion(secret_id, data) {
    const encodedData = Buffer.from(JSON.stringify(data)).toString('base64');
    const res = await axios.post(
        `${BASE_URL}/secrets/${secret_id}/versions`,
        { data: encodedData },
        { headers }
    );
    return res.data;
}

// Retrieve latest version
async function getLatestSecret(secret_id) {
    const res = await axios.get(
        `${BASE_URL}/secrets/${secret_id}/versions/latest/access`,
        { headers }
    );
    const decoded = Buffer.from(res.data.data, 'base64').toString('utf8');
    return {...res.data, data: JSON.parse(decoded)};
}

// List secrets
async function listSecrets(path = '/') {
    const res = await axios.get(
        `${BASE_URL}/secrets?project_id=${SCW_PROJECT_ID}&path=${encodeURIComponent(path)}`,
        { headers }
    );
    return res.data.secrets;
}

// Delete a secret
async function deleteSecret(secret_id) {
    await axios.delete(`${BASE_URL}/secrets/${secret_id}`, { headers });
}

module.exports = {
    createSecret,
    addSecretVersion,
    getLatestSecret,
    listSecrets,
    deleteSecret,
};
