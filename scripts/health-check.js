#!/usr/bin/env node

const http = require('http');

const checkHealth = () => {
  const options = {
    hostname: 'localhost',
    port: process.env.PORT || 3000,
    path: '/redbluefx/api/health',
    method: 'GET',
    timeout: 5000,
  };

  return new Promise((resolve, reject) => {
    console.log('Performing health check...');
    
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          if (res.statusCode === 200) {
            const response = JSON.parse(data);
            console.log('✅ Health check passed:', response);
            resolve(response);
          } else {
            console.log('❌ Health check failed with status:', res.statusCode);
            reject(new Error(`Health check failed with status: ${res.statusCode}`));
          }
        } catch (error) {
          console.log('❌ Health check failed - Invalid JSON response:', data);
          reject(new Error('Invalid JSON response'));
        }
      });
    });

    req.on('timeout', () => {
      console.log('❌ Health check timed out');
      req.destroy();
      reject(new Error('Health check timed out'));
    });

    req.on('error', (error) => {
      console.log('❌ Health check failed:', error.message);
      reject(error);
    });

    req.setTimeout(5000);
    req.end();
  });
};

// Run health check
checkHealth()
  .then(() => {
    console.log('Health check completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Health check failed:', error.message);
    process.exit(1);
  }); 