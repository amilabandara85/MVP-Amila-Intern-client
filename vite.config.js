import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import child_process from 'child_process';
import { env } from 'process';
import tailwindcss from '@tailwindcss/vite'

const baseFolder =
    env.APPDATA !== undefined && env.APPDATA !== ''
        ? `${env.APPDATA}/ASP.NET/https`
        : `${env.HOME}/.aspnet/https`;

const certificateName = "amilaonboarding.client";
const certFilePath = path.join(baseFolder, `${certificateName}.pem`);
const keyFilePath = path.join(baseFolder, `${certificateName}.key`);

if (!fs.existsSync(baseFolder)) {
    fs.mkdirSync(baseFolder, { recursive: true });
}

if (!fs.existsSync(certFilePath) || !fs.existsSync(keyFilePath)) {
    if (0 !== child_process.spawnSync('dotnet', [
        'dev-certs',
        'https',
        '--export-path',
        certFilePath,
        '--format',
        'Pem',
        '--no-password',
    ], { stdio: 'inherit', }).status) {
        throw new Error("Could not create certificate.");
    }
}

const target = env.ASPNETCORE_HTTPS_PORT ? `https://localhost:${env.ASPNETCORE_HTTPS_PORT}` :
    env.ASPNETCORE_URLS ? env.ASPNETCORE_URLS.split(';')[0] : 'https://localhost:7267';


// https://vitejs.dev/config/
//export default defineConfig({
//    plugins: [plugin(), tailwindcss()],
//    resolve: {
//        alias: {
//            '@': fileURLToPath(new URL('./src', import.meta.url))
//        }
//    },

//redux....

export default defineConfig({

    plugins: [plugin(), tailwindcss()],

    resolve: {
        // Fixes the "Invalid hook call" by forcing all modules to use the same React copy
        alias: {
            'react': path.resolve(__dirname, 'node_modules/react'),
            'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
            // Removed the commented out/unused line
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    }, // <-- COMMA ADDED HERE TO FIX SYNTAX ERROR!

    //..........................

    server: {
        proxy: {
            '^/weatherforecast': {
                target, 
                secure: false
            },

            '/api': {
                target: 'https://localhost:7267',
                changeOrigin: true,
                secure: false,
            },

            '^/stores': {
                target: 'https://localhost:7267',
                changeOrigin: true,
                secure: false
            },

            '^/customers': {
                target: 'https://localhost:7267',
                changeOrigin: true,
                secure: false

            },

            '^/products': {
                target: 'https://localhost:7267',
                changeOrigin: true,
                secure: false
            },

            '^/saless': {
                target: 'https://localhost:7267',
                changeOrigin: true,
                secure: false
            }

        },
        port: parseInt(env.DEV_SERVER_PORT || '55676'),
        https: {
            key: fs.readFileSync(keyFilePath),
            cert: fs.readFileSync(certFilePath),
        }
    }
});
