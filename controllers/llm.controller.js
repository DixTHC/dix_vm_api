
const fs = require('fs/promises');
const path = require('path');

const MODEL_ROOT = '/opt/dix-ai/models/gguf';

const CATEGORIES = [
    'chat',
    'coder',
    'general',
    'reasoning',
    'uncensored',
    'embedding',
    'multimodal'
];

class LLMController {

    async scanDirectory(directory, category, files = []) {
        let entries;

        try {
            entries = await fs.readdir(directory, {
                withFileTypes: true
            });
        } catch (error) {
            if (error.code === 'ENOENT') return files;
            throw error;
        }

        for (const entry of entries) {
            const fullPath = path.join(directory, entry.name);

            if (entry.isSymbolicLink()) continue;

            if (entry.isDirectory()) {
                await this.scanDirectory(fullPath, category, files);
                continue;
            }

            if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== '.gguf') {
                continue;
            }

            const stat = await fs.stat(fullPath);

            files.push({
                name: entry.name,
                category,
                path: fullPath,
                size: stat.size,
                size_mb: Number((stat.size / 1024 / 1024).toFixed(2)),
                modified: stat.mtime.toISOString()
            });
        }

        return files;
    }

    getModels = async (req, res) => {
        try {
            await fs.mkdir('/opt/dix-ai/logs', { recursive: true });

            await fs.mkdir(MODEL_ROOT, { recursive: true });

            const categories = {};

            for (const category of CATEGORIES) {
                const categoryPath = path.join(MODEL_ROOT, category);

                await fs.mkdir(categoryPath, { recursive: true });

                categories[category] = {
                    path: categoryPath,
                    models: await this.scanDirectory(categoryPath, category)
                };
            }

            const allModels = Object.values(categories)
                .flatMap(category => category.models);

            return res.status(200).json({
                status: 'success',
                timestamp: new Date().toISOString(),

                storage: {
                    root: MODEL_ROOT,
                    logs: '/opt/dix-ai/logs'
                },

                summary: {
                    categories: CATEGORIES.length,
                    total_models: allModels.length,
                    total_size_bytes: allModels.reduce(
                        (total, model) => total + model.size,
                        0
                    )
                },

                categories
            });

        } catch (error) {
            console.error('[LLM] Erro:', error);

            return res.status(500).json({
                status: 'error',
                message: 'Falha ao identificar modelos.',
                error: error.message
            });
        }
    };
}

module.exports = new LLMController();
