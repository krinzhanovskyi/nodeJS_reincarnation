import express from 'express';
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const dataDir = process.env.DATA_DIR ?? './data';
mkdirSync(dataDir, { recursive: true });
app.use(express.json({ limit: '64kb' }));

const models = {
    tickets: {
        title: 'text', description: 'optionalText', priority: ['low', 'medium', 'high'],
        status: ['todo', 'doing', 'done'],
        seed: [{ title: 'Navigation erstellen', description: 'Menü entwerfen', priority: 'medium', status: 'todo' }]
    },
    assets: {
        name: 'text', description: 'optionalText', type: ['laptop', 'monitor', 'other'],
        status: ['available', 'loaned'],
        seed: [{ name: 'Notebook 01', description: 'Testgerät', type: 'laptop', status: 'available' }]
    },
    snippets: {
        title: 'text', language: ['javascript', 'html', 'css', 'other'],
        code: 'code', favorite: 'boolean',
        seed: [{ title: 'Hello world', language: 'javascript', code: 'console.log("Hello world");', favorite: false }]
    }
};

function load(resource) {
    const path = join(dataDir, resource + '.json');
    try {
        return JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        const records = models[resource].seed.map(item => ({ id: randomUUID(), ...item }));
        save(resource, records);
        return records;
    }
}

function save(resource, records) {
    const path = join(dataDir, resource + '.json');
    writeFileSync(path + '.tmp', JSON.stringify(records, null, 2));
    renameSync(path + '.tmp', path);
}

function validate(resource, body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
    const result = {};
    for (const [key, rule] of Object.entries(models[resource])) {
        if (key === 'seed') continue;
        const value = body[key];
        if (Array.isArray(rule)) {
            if (!rule.includes(value)) return null;
        } else if (rule === 'boolean') {
            if (typeof value !== 'boolean') return null;
        } else if (rule === 'optionalText') {
            if (typeof value !== 'string' || value.length > 1000) return null;
        } else if (typeof value !== 'string' || !value.trim() || value.length > (rule === 'code' ? 10000 : 200)) {
            return null;
        }
        result[key] = value;
    }
    return result;
}

const openApiSpec = parse(readFileSync(new URL('./openapi.yaml', import.meta.url), 'utf8'));
app.get('/api/openapi.json', (_req, res) => res.json(openApiSpec));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
for (const resource of Object.keys(models)) {
    const base = '/api/' + resource;
    app.get(base, (_req, res) => res.json(load(resource)));
    app.get(base + '/:id', (req, res) => {
        const record = load(resource).find(item => item.id === req.params.id);
        return record ? res.json(record) : res.status(404).json({ error: 'Not found' });
    });
    app.post(base, (req, res) => {
        const data = validate(resource, req.body);
        if (!data) return res.status(400).json({ error: 'Invalid data' });
        const records = load(resource);
        const record = { id: randomUUID(), ...data };
        save(resource, [...records, record]);
        res.status(201).json(record);
    });
    app.put(base + '/:id', (req, res) => {
        const records = load(resource);
        const index = records.findIndex(item => item.id === req.params.id);
        if (index < 0) return res.status(404).json({ error: 'Not found' });
        const data = validate(resource, req.body);
        if (!data) return res.status(400).json({ error: 'Invalid data' });
        records[index] = { id: req.params.id, ...data };
        save(resource, records);
        res.json(records[index]);
    });
    app.delete(base + '/:id', (req, res) => {
        const records = load(resource);
        const remaining = records.filter(item => item.id !== req.params.id);
        if (remaining.length === records.length) return res.status(404).json({ error: 'Not found' });
        save(resource, remaining);
        res.status(204).end();
    });
}

app.use((_req, res) => res.status(404).json({ error: 'Unknown route' }));
app.use((error, _req, res, _next) => {
    if (error.status === 400 || error.status === 413) {
        return res.status(error.status).json({ error: 'Invalid request body' });
    }
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
});
app.listen(port, '0.0.0.0', () => console.log('API listening on port ' + port));
