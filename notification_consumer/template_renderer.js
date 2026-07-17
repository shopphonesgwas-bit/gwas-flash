const fs = require('fs');
const path = require('path');
const nunjucks = require('nunjucks');

const templatesDir = path.resolve(__dirname, '..', 'content', 'subscriptions-and-notifications', 'templates');

const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(templatesDir), {
  autoescape: false,
  throwOnUndefined: true
});

env.addFilter('currency', (value) => {
  if (value == null) return '';
  const text = String(value).trim();
  const numeric = Number(text.replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(numeric)) return text;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(numeric);
});

function renderTemplate(templatePath, context) {
  return env.render(templatePath, context);
}

module.exports = { renderTemplate };
