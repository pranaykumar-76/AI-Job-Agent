const chalk = require('chalk');

function log(msg)     { console.log(chalk.gray(`[${time()}]`) + ' ' + chalk.cyan('INFO ') + ' ' + chalk.white(msg)); }
function success(msg) { console.log(chalk.gray(`[${time()}]`) + ' ' + chalk.green('✓ OK  ') + ' ' + chalk.green(msg)); }
function error(msg)   { console.log(chalk.gray(`[${time()}]`) + ' ' + chalk.red('✗ ERR ') + ' ' + chalk.red(msg)); }
function warn(msg)    { console.log(chalk.gray(`[${time()}]`) + ' ' + chalk.yellow('WARN ') + ' ' + chalk.yellow(msg)); }
function info(msg)    { console.log(chalk.gray(`[${time()}]`) + ' ' + chalk.blue('NOTE ') + ' ' + chalk.blue(msg)); }
function time()       { return new Date().toLocaleTimeString(); }

module.exports = { log, success, error, warn, info };
