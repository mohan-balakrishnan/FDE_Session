/**
 * Health Check Routes
 *
 * Provides endpoints for monitoring server health:
 * - /health      : Lightweight liveness probe (for load balancers)
 * - /health/ready: Detailed readiness probe (checks dependencies)
 * - /health/version: Build number and environment name
 * - /health/server-info: Hostname, private IP and (on Azure VMs) public IP, for the site header
 */

import express from 'express';
import mongoose from 'mongoose';
import os from 'os';
import net from 'net';
import { buildInfo } from '../utils/buildInfo.js';

const router = express.Router();

/**
 * GET /health
 * Lightweight liveness probe for load balancers
 */
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /health/version
 * Build number and environment name, for the badge in the website and admin headers
 */
router.get('/version', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.status(200).json(buildInfo());
});

// Private IP from the network card; public IP from the Azure instance metadata service (only answers on Azure VMs).
function privateIp() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const n of list) if (n.family === 'IPv4' && !n.internal) return n.address;
  }
  return null;
}

function isPrivate(ip) {
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254);
}

let publicIpCache = { value: null, at: 0 };
async function azurePublicIp() {
  if (process.env.PUBLIC_IP) return process.env.PUBLIC_IP; // set explicitly (setup.sh does this when given an address)
  if (Date.now() - publicIpCache.at < 5 * 60 * 1000) return publicIpCache.value;
  let value = null;
  try {
    const r = await fetch(
      'http://169.254.169.254/metadata/instance/network/interface/0/ipv4/ipAddress/0/publicIpAddress?api-version=2021-02-01&format=text',
      { headers: { Metadata: 'true' }, signal: AbortSignal.timeout(1000) }
    );
    if (r.ok) value = (await r.text()).trim() || null;
  } catch { /* not on Azure, or no public IP on this VM */ }
  publicIpCache = { value, at: Date.now() };
  return value;
}

/**
 * GET /health/server-info
 * Which machine answered. The public IP is null off Azure or when the VM has none.
 */
router.get('/server-info', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  // Public IP: explicit setting, else Azure metadata, else the address the browser used to reach us (when it is an IP).
  const host = req.hostname;
  const fromHost = net.isIPv4(host) && !isPrivate(host) ? host : null;
  const publicIp = (await azurePublicIp()) || fromHost;
  res.status(200).json({ hostname: os.hostname(), privateIp: privateIp(), publicIp });
});

/**
 * GET /health/ready
 * Detailed readiness probe with dependency checks
 */
router.get('/ready', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    checks: {},
  };

  let httpStatus = 200;

  // Check MongoDB connection
  try {
    const dbState = mongoose.connection.readyState;
    const stateMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    if (dbState === 1) {
      // Measure DB latency with a simple ping
      const start = Date.now();
      await mongoose.connection.db.admin().ping();
      const latency = Date.now() - start;

      health.checks.database = {
        status: 'healthy',
        state: stateMap[dbState],
        latency: `${latency}ms`,
      };
    } else {
      health.checks.database = {
        status: 'unhealthy',
        state: stateMap[dbState] || 'unknown',
      };
      health.status = 'degraded';
      httpStatus = 503;
    }
  } catch (err) {
    health.checks.database = {
      status: 'unhealthy',
      error: 'Database readiness check failed',
    };
    health.status = 'degraded';
    httpStatus = 503;
  }

  // Memory usage
  const memUsage = process.memoryUsage();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();

  health.checks.memory = {
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
    rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
    systemFree: `${Math.round(freeMem / 1024 / 1024)}MB`,
    systemTotal: `${Math.round(totalMem / 1024 / 1024)}MB`,
  };

  // System info
  health.system = {
    platform: process.platform,
    nodeVersion: process.version,
    cpuCores: os.cpus().length,
    loadAvg: os.loadavg().map((l) => l.toFixed(2)),
  };

  // Environment info
  health.environment = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 4000,
  };

  res.status(httpStatus).json(health);
});

export default router;
