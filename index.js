const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const yaml = require('yaml');
const chalk = require('chalk');
const { QuickDB } = require('quick.db');
const db = new QuickDB();

// Deprecation uyarılarını sustur
process.removeAllListeners('warning');

const configFile = fs.readFileSync('./config.yml', 'utf8');
const config = yaml.parse(configFile);

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences
    ]
});

client.commands = new Collection();
client.config = config;
client.db = db;

// Logger Fonksiyonları
const logger = {
    info: (msg) => console.log(`${chalk.blue('[BİLGİ]')} ${msg}`),
    success: (msg) => console.log(`${chalk.green('[BAŞARILI]')} ${msg}`),
    warn: (msg) => console.log(`${chalk.yellow('[UYARI]')} ${msg}`),
    error: (msg) => console.log(`${chalk.red('[HATA]')} ${msg}`)
};

// Command Handler
const commandFiles = [];
const readCommands = (dir) => {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const stat = fs.lstatSync(`${dir}/${file}`);
        if (stat.isDirectory()) {
            readCommands(`${dir}/${file}`);
        } else if (file.endsWith('.js')) {
            const command = require(`${dir}/${file}`);
            client.commands.set(command.data.name, command);
            commandFiles.push(command.data.toJSON());
        }
    }
};
readCommands('./src/commands');

// Event Handler
const eventFiles = fs.readdirSync('./src/events').filter(file => file.endsWith('.js'));
for (const file of eventFiles) {
    const event = require(`./src/events/${file}`);
    const eventName = event.name === 'ready' ? 'ready' : event.name; // v14 ready desteği
    if (event.once) {
        client.once(eventName, (...args) => event.execute(...args, client));
    } else {
        client.on(eventName, (...args) => event.execute(...args, client));
    }
}

client.login(config.token).then(() => {
    logger.success(`${client.user.tag} başarıyla aktif edildi!`);
}).catch((err) => {
    logger.error(`Giriş yapılamadı: ${err.message}`);
});

// Slash Command Registration
const rest = new REST({ version: '10' }).setToken(config.token);
(async () => {
    try {
        logger.info('Slash komutları yükleniyor...');
        await rest.put(
            Routes.applicationCommands(config.clientId),
            { body: commandFiles },
        );
        logger.success('Slash komutları başarıyla yüklendi.');
    } catch (error) {
        logger.error(`Slash komut yükleme hatası: ${error.message}`);
    }
})();
