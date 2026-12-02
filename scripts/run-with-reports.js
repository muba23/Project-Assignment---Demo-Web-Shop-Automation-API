const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const newman = require('newman');

const rootDir = path.resolve(__dirname, '..');
const allureResultsDir = path.join(rootDir, 'allure-results');
const allureReportDir = path.join(rootDir, 'allure-report');
const reportsDir = path.join(rootDir, 'reports');
const collectionPath = path.join(
  rootDir,
  'api-tests',
  'jsonplaceholder-users.postman_collection.json',
);

function cleanDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function runPlaywright(args) {
  const playwrightCli = path.join(rootDir, 'node_modules', '@playwright', 'test', 'cli.js');
  const result = spawnSync(process.execPath, [playwrightCli, ...args], {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  });
  return result.status ?? 1;
}

function runNewman(folderName) {
  ensureDir(reportsDir);
  const htmlReportPath = path.join(reportsDir, 'newman-report.html');

  return new Promise((resolve) => {
    newman.run(
      {
        collection: collectionPath,
        folder: folderName || undefined,
        reporters: ['cli', 'htmlextra', 'allure'],
        reporter: {
          htmlextra: {
            export: htmlReportPath,
            title: 'JSONPlaceholder Users API Report',
          },
          allure: {
            resultsDir: allureResultsDir,
          },
        },
      },
      (err, summary) => {
        if (err) {
          console.error(err);
          resolve(1);
          return;
        }
        const failures = summary?.run?.failures || [];
        resolve(failures.length > 0 ? 1 : 0);
      },
    );
  });
}

function runAllureCli(allureArgs) {
  const allureDistDir = path.join(rootDir, 'node_modules', 'allure-commandline', 'dist');
  const separator = process.platform === 'win32' ? ';' : ':';
  const classpath = [
    path.join(allureDistDir, 'lib', '*'),
    path.join(allureDistDir, 'lib', 'config'),
  ].join(separator);

  const javaExe = process.env.JAVA_HOME
    ? path.join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
    : 'java';

  const result = spawnSync(
    javaExe,
    ['-classpath', classpath, 'io.qameta.allure.CommandLine', ...allureArgs],
    {
      cwd: rootDir,
      stdio: 'inherit',
      env: process.env,
    },
  );
  if (result.error) {
    console.error('Failed to run Allure CLI via Java:', result.error);
    return 1;
  }
  return result.status ?? 0;
}

function generateAllureReport() {
  if (!fs.existsSync(allureResultsDir)) {
    return 0;
  }
  return runAllureCli(['generate', allureResultsDir, '--clean', '-o', allureReportDir]);
}

async function main() {
  const [, , mode, target] = process.argv;

  if (mode === 'allure-generate') {
    process.exit(generateAllureReport());
  }
  if (mode === 'allure-open') {
    process.exit(runAllureCli(['open', allureReportDir]));
  }
  if (mode === 'playwright-report') {
    process.exit(runPlaywright(['show-report']));
  }

  if (!['ui', 'api', 'all'].includes(mode)) {
    console.error(
      'Usage: node scripts/run-with-reports.js <ui|api|all|allure-generate|allure-open|playwright-report> [specPath|folderName]',
    );
    process.exit(1);
  }

  cleanDir(allureResultsDir);
  let exitCode = 0;

  if (mode === 'ui') {
    const pwArgs = ['test', '--workers=1'];
    if (target) {
      pwArgs.push(target);
    }
    exitCode = runPlaywright(pwArgs);
  } else if (mode === 'api') {
    exitCode = await runNewman(target);
  } else if (mode === 'all') {
    const uiCode = runPlaywright(['test', '--workers=1']);
    const apiCode = await runNewman();
    exitCode = uiCode !== 0 ? uiCode : apiCode;
  }

  const allureCode = generateAllureReport();
  if (exitCode === 0 && allureCode !== 0) {
    exitCode = allureCode;
  }

  process.exit(exitCode);
}

main();
