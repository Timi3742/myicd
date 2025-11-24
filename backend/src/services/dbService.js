import { exec } from 'child_process';
import util from 'util';
import os from 'os';

const execPromise = util.promisify(exec);
const isWindows = os.platform() === 'win32';
const serviceName = process.env.DB_SERVICE_NAME || 'mariadb';

export class DBService {
  static async start() {
    try {
      const command = isWindows 
        ? `net start ${serviceName}`
        : `sudo systemctl start ${serviceName}`;
      
      const { stdout } = await execPromise(command);
      console.log(`✅ ${serviceName} started: ${stdout.trim()}`);
      return true;
    } catch (error) {
      console.error(`❌ ${serviceName} start failed:`, error.stderr || error.message);
      return false;
    }
  }

  static async stop() {
    try {
      const command = isWindows 
        ? `net stop ${serviceName}`
        : `sudo systemctl stop ${serviceName}`;
      
      const { stdout } = await execPromise(command);
      console.log(`🛑 ${serviceName} stopped: ${stdout.trim()}`);
      return true;
    } catch (error) {
      console.error(`❌ ${serviceName} stop failed:`, error.stderr || error.message);
      return false;
    }
  }

  static async status() {
    try {
      const command = isWindows 
        ? `sc query ${serviceName} | findstr STATE`
        : `sudo systemctl is-active ${serviceName}`;
      
      const { stdout } = await execPromise(command);
      return isWindows 
        ? stdout.includes('RUNNING')
        : stdout.trim() === 'active';
    } catch (error) {
      return false;
    }
  }
}
 