#!/usr/bin/env node
const { prompt } = require('enquirer');
const {
    createSecret,
    addSecretVersion,
    getLatestSecret,
    listSecrets,
    deleteSecret,
} = require('./secretManager');

async function main() {
    try {
        const { action } = await prompt({
            type: 'select',
            name: 'action',
            message: 'What would you like to do?',
            choices: ['Create Secret', 'Add Secret Version', 'Get Secret', 'List Secrets', 'Delete Secret'],
        });
        let input, data;
        switch (action) {
            case 'Create Secret':
                input = await prompt([
                    { type: 'input', name: 'name', message: 'Secret name:' },
                    {
                        type: 'select',
                        name: 'type',
                        message: 'Secret type:',
                        choices: ['opaque', 'database_credentials', 'basic_credentials', 'ssh_key', 'certificate', 'key_value'],
                    },
                    {
                        type: 'input',
                        name: 'path',
                        message: 'Secret path (optional, default = "/"):',
                        initial: '/', // default value
                    },
                ]);

                data = await createSecret(input.name, input.type, input.path);
                console.log(`✅ Secret created:`, data);
                break;

            case 'Add Secret Version':
                input = await prompt([
                    { type: 'input', name: 'secret_id', message: 'Secret ID:' },
                    { type: 'input', name: 'data', message: 'Secret data (JSON):' },
                ]);

                data = await addSecretVersion(input.secret_id, JSON.parse(input.data));
                console.log(`✅ Secret version added:`, data);
                break;

            case 'Get Secret':
                input = await prompt({
                    type: 'input',
                    name: 'secret_id',
                    message: 'Secret ID:',
                });
                data = await getLatestSecret(input.secret_id);
                console.log(`🔑 Latest secret:`, data);
                break;

            case 'List Secrets': {
                input = await prompt({
                    type: 'input',
                    name: 'path',
                    message: 'Path to list (default = "/"):',
                    initial: '/',
                });

                data = await listSecrets(input.path);

                if (!data.length) {
                    console.log(`❌ No secrets found under path: ${input.path}`);
                } else {
                    console.log(`🔑 Secrets under ${input.path}:`);
                    data.forEach((s) =>
                        console.log(
                            `• Name: ${s.name} | ID: ${s.id} | Type: ${s.type}`
                        )
                    );
                }
                break;
            }

            case 'Delete Secret':
                input = await prompt({ type: 'input', name: 'secret_id', message: 'Secret ID:' });
                data = await deleteSecret(input.secret_id);
                console.log('❌ Secret deleted!', data);
                break;
        }
    } catch (err) {
        console.error('Error:', err.response?.data || err.message);
    }
}

main();
