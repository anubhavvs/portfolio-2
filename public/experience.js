const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, '../experience/experience.md');
const outputPath = path.join(__dirname, '../src/data/experience.json');

const parseMetadata = lines => {
  const metadata = {};

  for (const line of lines) {
    if (!line.trim()) continue;

    const separator = line.indexOf(':');
    if (separator === -1) {
      throw new Error(`Invalid experience metadata line: "${line.trim()}"`);
    }

    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (key === 'tags') {
      metadata.tags = value
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean);
    } else {
      metadata[key] = value;
    }
  }

  return metadata;
};

const parseExperience = source => {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const entries = [];
  let metadataLines = [];
  let bodyLines = [];
  let inMetadata = false;
  let hasEntry = false;

  const commitEntry = () => {
    if (!hasEntry) return;

    const metadata = parseMetadata(metadataLines);
    const missing = ['role', 'company', 'end'].filter(
      field => !metadata[field]
    );
    if (missing.length) {
      throw new Error(
        `Experience entry is missing required field(s): ${missing.join(', ')}`
      );
    }
    if (bodyLines.some(line => line.trim())) {
      throw new Error(
        'Experience entries must not contain description text outside the metadata block'
      );
    }

    const entry = {
      role: metadata.role,
      company: metadata.company,
    };
    if (metadata.start) entry.start = metadata.start;
    entry.end = metadata.end;
    if (metadata.location) entry.location = metadata.location;
    if (metadata.url) entry.url = metadata.url;
    if (metadata.tags?.length) entry.tags = metadata.tags;

    entries.push(entry);
  };

  for (const line of lines) {
    if (line.trim() === '---') {
      if (!inMetadata) {
        if (hasEntry) {
          commitEntry();
          metadataLines = [];
          bodyLines = [];
          hasEntry = false;
        }
        inMetadata = true;
      } else {
        inMetadata = false;
        hasEntry = true;
      }
    } else if (inMetadata) {
      metadataLines.push(line);
    } else if (hasEntry) {
      bodyLines.push(line);
    }
  }

  if (inMetadata) {
    throw new Error('Experience metadata block is not closed with ---');
  }

  commitEntry();
  return entries;
};

const generateExperience = () => {
  const source = fs.readFileSync(sourcePath, 'utf8');
  const entries = parseExperience(source);

  if (!entries.length) {
    throw new Error('No experience entries found in experience/experience.md');
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(entries, null, 2)}\n`);
  return entries;
};

if (require.main === module) {
  generateExperience();
}

module.exports = { parseExperience, generateExperience };
