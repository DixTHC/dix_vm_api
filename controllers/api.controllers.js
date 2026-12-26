
const si = require('systeminformation');

class ApiController {

    async getInfo(req, res) {
        try {
            const [cpu, cpuLoad, memory, disks] = await Promise.all([
                si.cpu(),
                si.currentLoad(),
                si.mem(),
                si.fsSize()
            ]);

            const disk = disks.find(d => d.mount === '/') || disks[0];

            res.status(200).json({
                status: 'success',
                timestamp: new Date().toISOString(),

                cpu: {
                    manufacturer: cpu.manufacturer,
                    brand: cpu.brand,
                    cores: cpu.cores,
                    physicalCores: cpu.physicalCores,
                    usage: Number(cpuLoad.currentLoad.toFixed(2))
                },

                ram: {
                    total: memory.total,
                    used: memory.used,
                    free: memory.available,
                    usage: Number(
                        ((memory.used / memory.total) * 100).toFixed(2)
                    )
                },

                disk: disk ? {
                    filesystem: disk.fs,
                    mount: disk.mount,
                    total: disk.size,
                    used: disk.used,
                    available: disk.available,
                    usage: disk.use
                } : null
            });

        } catch (error) {
            console.error('Erro ao coletar informações:', error);

            res.status(500).json({
                status: 'error',
                message: 'Falha ao coletar informações da VM.'
            });
        }
    }
}

module.exports = new ApiController();
