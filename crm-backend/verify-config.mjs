#!/usr/bin/env node

/**
 * 🔍 Script de vérification de la configuration Payload CMS
 * Vérifie que la collection Users est correctement configurée
 * avec les champs de sécurité (lockUntil, loginAttempts)
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
}

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.cyan}${msg}${colors.reset}\n`),
}

let hasErrors = false

// Vérifications
log.title('🔍 Vérification de la configuration Payload CMS')

// 1. Vérifier l'existence du fichier Users.ts
const usersFilePath = path.join(__dirname, 'src', 'collections', 'Users.ts')
if (fs.existsSync(usersFilePath)) {
  log.success('Fichier Users.ts trouvé')
  
  // Vérifier le contenu
  const content = fs.readFileSync(usersFilePath, 'utf-8')
  
  if (content.includes('loginAttempts')) {
    log.success('Champ "loginAttempts" détecté dans Users.ts')
  } else {
    log.error('Champ "loginAttempts" manquant dans Users.ts')
    hasErrors = true
  }
  
  if (content.includes('lockUntil')) {
    log.success('Champ "lockUntil" détecté dans Users.ts')
  } else {
    log.error('Champ "lockUntil" manquant dans Users.ts')
    hasErrors = true
  }
  
  if (content.includes('auth:')) {
    log.success('Configuration auth trouvée dans Users.ts')
  } else {
    log.warning('Configuration auth manquante dans Users.ts')
  }
} else {
  log.error(`Fichier Users.ts introuvable : ${usersFilePath}`)
  hasErrors = true
}

// 2. Vérifier payload.config.ts
const configPath = path.join(__dirname, 'src', 'payload.config.ts')
if (fs.existsSync(configPath)) {
  log.success('Fichier payload.config.ts trouvé')
  
  const configContent = fs.readFileSync(configPath, 'utf-8')
  
  if (configContent.includes("from './collections/Users'")) {
    log.success('Import de Users détecté dans payload.config.ts')
  } else {
    log.error("Import de Users manquant dans payload.config.ts")
    log.info("Ajoutez : import { Users } from './collections/Users'")
    hasErrors = true
  }
  
  if (configContent.includes('collections:')) {
    if (configContent.includes('Users')) {
      log.success('Collection Users ajoutée dans le tableau collections')
    } else {
      log.error('Collection Users manquante dans le tableau collections')
      log.info('Ajoutez Users dans le tableau collections: [Users, ...]')
      hasErrors = true
    }
  } else {
    log.error('Configuration collections manquante')
    hasErrors = true
  }
} else {
  log.error(`Fichier payload.config.ts introuvable : ${configPath}`)
  hasErrors = true
}

// 3. Vérifier les variables d'environnement
log.title('🔐 Variables d\'environnement')

const envPath = path.join(__dirname, '.env')
if (fs.existsSync(envPath)) {
  log.success('Fichier .env trouvé')
  
  const envContent = fs.readFileSync(envPath, 'utf-8')
  
  if (envContent.includes('DATABASE_URI')) {
    log.success('DATABASE_URI configuré')
  } else {
    log.error('DATABASE_URI manquant dans .env')
    hasErrors = true
  }
  
  if (envContent.includes('PAYLOAD_SECRET')) {
    log.success('PAYLOAD_SECRET configuré')
  } else {
    log.warning('PAYLOAD_SECRET manquant dans .env (utilisera la valeur par défaut)')
  }
} else {
  log.error('Fichier .env introuvable')
  hasErrors = true
}

// 4. Vérifier package.json
const packagePath = path.join(__dirname, 'package.json')
if (fs.existsSync(packagePath)) {
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf-8'))
  
  const requiredDeps = [
    'payload',
    '@payloadcms/db-postgres',
    '@payloadcms/richtext-lexical',
  ]
  
  requiredDeps.forEach((dep) => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      log.success(`Dépendance ${dep} installée`)
    } else {
      log.error(`Dépendance ${dep} manquante`)
      hasErrors = true
    }
  })
}

// Résumé final
log.title('📊 Résumé')

if (hasErrors) {
  log.error('Des erreurs ont été détectées ! Veuillez les corriger avant de continuer.')
  log.info('\nConsultez le guide MIGRATION_FIX_GUIDE.md pour plus d\'informations')
  process.exit(1)
} else {
  log.success('✨ Tout est configuré correctement !')
  log.info('\nVous pouvez maintenant démarrer le serveur avec : npm run dev')
  log.info('Refusez les migrations qui proposent de supprimer lockUntil ou loginAttempts')
  process.exit(0)
}
