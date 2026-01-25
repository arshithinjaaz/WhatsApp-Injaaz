const multer = require('multer');
const { parse } = require('csv-parse');
const { Readable } = require('stream');
const Contact = require('../models/Contact');
const Tag = require('../models/Tag');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

/**
 * Import contacts from CSV
 */
exports.importContacts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { tagIds, skipDuplicates = true, updateExisting = false } = req.body;
    const userId = req.user._id;

    // Parse CSV
    const records = await parseCSV(req.file.buffer);

    if (records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'CSV file is empty or has no valid data'
      });
    }

    // Validate and process records
    const results = {
      total: records.length,
      imported: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
      errors: []
    };

    // Parse tags if provided
    const tags = tagIds ? (Array.isArray(tagIds) ? tagIds : JSON.parse(tagIds)) : [];

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const rowNum = i + 2; // +2 for header row and 0-index

      try {
        // Validate required fields
        const phoneNumber = normalizePhoneNumber(record.phone || record.phoneNumber || record.mobile);
        const name = record.name || record.Name || record.fullName || `Contact ${phoneNumber.slice(-4)}`;

        if (!phoneNumber) {
          results.errors.push({ row: rowNum, error: 'Missing phone number' });
          results.failed++;
          continue;
        }

        // Check for existing contact
        const existingContact = await Contact.findOne({
          phoneNumber,
          createdBy: userId
        });

        if (existingContact) {
          if (updateExisting) {
            // Update existing contact
            existingContact.name = name;
            existingContact.email = record.email || record.Email || existingContact.email;
            
            // Add new tags without removing existing
            if (tags.length > 0) {
              const existingTags = existingContact.tags.map(t => t.toString());
              const newTags = tags.filter(t => !existingTags.includes(t));
              existingContact.tags.push(...newTags);
            }

            await existingContact.save();
            results.updated++;
          } else if (skipDuplicates) {
            results.skipped++;
          } else {
            results.errors.push({ row: rowNum, error: 'Duplicate phone number' });
            results.failed++;
          }
          continue;
        }

        // Create new contact
        const contactData = {
          name,
          phoneNumber,
          email: record.email || record.Email || undefined,
          tags,
          metadata: {},
          createdBy: userId
        };

        // Add any extra fields to metadata
        const knownFields = ['name', 'Name', 'fullName', 'phone', 'phoneNumber', 'mobile', 'email', 'Email'];
        for (const [key, value] of Object.entries(record)) {
          if (!knownFields.includes(key) && value) {
            contactData.metadata[key] = value;
          }
        }

        await Contact.create(contactData);
        results.imported++;

        // Update tag counts
        for (const tagId of tags) {
          await Tag.findByIdAndUpdate(tagId, { $inc: { contactCount: 1 } });
        }

      } catch (error) {
        results.errors.push({ row: rowNum, error: error.message });
        results.failed++;
      }
    }

    res.json({
      success: true,
      message: `Import completed: ${results.imported} imported, ${results.updated} updated, ${results.skipped} skipped, ${results.failed} failed`,
      data: results
    });

  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get import template (sample CSV)
 */
exports.getImportTemplate = (req, res) => {
  const csvContent = `name,phone,email
John Doe,+1234567890,john@example.com
Jane Smith,+0987654321,jane@example.com
Mike Johnson,+1122334455,mike@example.com`;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="contacts_template.csv"');
  res.send(csvContent);
};

/**
 * Validate CSV before import (preview)
 */
exports.previewImport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const records = await parseCSV(req.file.buffer);
    const userId = req.user._id;

    // Analyze the data
    const preview = {
      totalRows: records.length,
      columns: records.length > 0 ? Object.keys(records[0]) : [],
      sample: records.slice(0, 5),
      validation: {
        valid: 0,
        duplicates: 0,
        invalid: 0,
        errors: []
      }
    };

    // Check for duplicates and validate
    const phoneNumbers = new Set();
    
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const phone = normalizePhoneNumber(record.phone || record.phoneNumber || record.mobile);

      if (!phone) {
        preview.validation.invalid++;
        if (preview.validation.errors.length < 10) {
          preview.validation.errors.push({ row: i + 2, error: 'Missing phone number' });
        }
        continue;
      }

      if (phoneNumbers.has(phone)) {
        preview.validation.duplicates++;
        continue;
      }

      phoneNumbers.add(phone);

      // Check if exists in database
      const exists = await Contact.exists({ phoneNumber: phone, createdBy: userId });
      if (exists) {
        preview.validation.duplicates++;
      } else {
        preview.validation.valid++;
      }
    }

    res.json({
      success: true,
      data: preview
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Parse CSV buffer to array of objects
 */
function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const records = [];
    
    const parser = parse({
      columns: true, // Use first row as headers
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true
    });

    parser.on('readable', () => {
      let record;
      while ((record = parser.read()) !== null) {
        records.push(record);
      }
    });

    parser.on('error', (err) => {
      reject(err);
    });

    parser.on('end', () => {
      resolve(records);
    });

    // Convert buffer to stream
    const stream = Readable.from(buffer.toString());
    stream.pipe(parser);
  });
}

/**
 * Normalize phone number
 */
function normalizePhoneNumber(phone) {
  if (!phone) return null;
  
  // Remove all non-digit characters except leading +
  let normalized = phone.toString().trim();
  
  // Keep only digits and leading +
  if (normalized.startsWith('+')) {
    normalized = '+' + normalized.slice(1).replace(/\D/g, '');
  } else {
    normalized = normalized.replace(/\D/g, '');
  }

  // Must be at least 10 digits
  const digits = normalized.replace(/\D/g, '');
  if (digits.length < 10) {
    return null;
  }

  return normalized;
}

// Export multer middleware
exports.uploadMiddleware = upload.single('file');
