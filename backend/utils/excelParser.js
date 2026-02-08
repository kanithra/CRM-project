// utils/excelParser.js - Excel/CSV Parser for Bulk Lead Upload

const XLSX = require('xlsx');

// Parse Excel/CSV file for leads
const parseExcel = async (fileBuffer) => {
  try {
    // Read workbook from buffer
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

    // Get first worksheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const rawData = XLSX.utils.sheet_to_json(worksheet);

    if (!rawData || rawData.length === 0) {
      throw new Error('No data found in the file');
    }

    // Map and validate data
    const leads = rawData.map((row, index) => {
      try {
        // Map column headers (case-insensitive and flexible)
        const getField = (possibleNames) => {
          for (const name of possibleNames) {
            const key = Object.keys(row).find(
              (k) => k.toLowerCase().trim() === name.toLowerCase()
            );
            if (key && row[key]) return row[key];
          }
          return null;
        };

        const lead = {
          date: getField(['date', 'Date', 'DATE']) || new Date(),
          name: getField(['name', 'Name', 'NAME', 'Lead Name', 'Student Name']),
          qualification: getField(['qualification', 'Qualification', 'QUALIFICATION', 'Degree']),
          yearOfPassing: getField(['year of passing', 'Year Of Passing', 'Year', 'Passing Year']),
          phoneNumber: getField(['phone number', 'Phone Number', 'Phone', 'Mobile', 'Contact']),
          location: getField(['location', 'Location', 'LOCATION', 'City']),
          followingUpdates: getField(['following updates', 'Status', 'Follow Up Status']) || 'No response',
          detailsSent: getField(['details sent', 'Details Sent']) || 'No',
          assignedTo: getField(['assigned to', 'Assigned To', 'Sales Person']),
          course: getField(['course', 'Course', 'COURSE', 'Program']),
          source: getField(['source', 'Source', 'SOURCE', 'Lead Source']) || 'Referral',
        };

        // Validate required fields
        if (!lead.name || !lead.phoneNumber) {
          throw new Error(`Row ${index + 2}: Name and Phone Number are required`);
        }

        // Validate phone number format (Indian)
        const phoneRegex = /^[6-9]\d{9}$/;
        const cleanPhone = String(lead.phoneNumber).replace(/\D/g, '');
        
        if (!phoneRegex.test(cleanPhone)) {
          console.warn(`Row ${index + 2}: Invalid phone number format - ${lead.phoneNumber}`);
        } else {
          lead.phoneNumber = cleanPhone;
        }

        // Validate followingUpdates enum
        const validStatuses = ['Interest', 'Not interest', 'Call back', 'No response', 'Call done'];
        if (!validStatuses.includes(lead.followingUpdates)) {
          lead.followingUpdates = 'No response';
        }

        // Validate source enum
        const validSources = ['Facebook', 'Instagram', 'Referral', 'Ads'];
        if (!validSources.includes(lead.source)) {
          lead.source = 'Referral';
        }

        // Validate detailsSent enum
        const validDetailsSent = ['Yes', 'No'];
        if (!validDetailsSent.includes(lead.detailsSent)) {
          lead.detailsSent = 'No';
        }

        return lead;
      } catch (error) {
        console.error(`Error parsing row ${index + 2}:`, error.message);
        return null;
      }
    });

    // Filter out null values (invalid rows)
    const validLeads = leads.filter((lead) => lead !== null);

    if (validLeads.length === 0) {
      throw new Error('No valid data found in the file');
    }

    console.log(` Parsed ${validLeads.length} valid leads out of ${rawData.length} rows`);

    return validLeads;
  } catch (error) {
    console.error('Excel parse error:', error);
    throw new Error(`Failed to parse Excel file: ${error.message}`);
  }
};

// Generate sample Excel template for leads
const generateSampleTemplate = () => {
  const sampleData = [
    {
      Date: new Date().toISOString().split('T')[0],
      Name: 'John Doe',
      Qualification: "Bachelor's Degree",
      'Year Of Passing': '2023',
      'Phone Number': '9876543210',
      Location: 'Mumbai',
      'Following Updates': 'Interest',
      'Details Sent': 'Yes',
      'Assigned To': 'Sales Team - John',
      Course: 'Web Development',
      Source: 'Facebook',
    },
    {
      Date: new Date().toISOString().split('T')[0],
      Name: 'Jane Smith',
      Qualification: "Master's Degree",
      'Year Of Passing': '2022',
      'Phone Number': '8765432109',
      Location: 'Delhi',
      'Following Updates': 'Call back',
      'Details Sent': 'No',
      'Assigned To': 'Sales Team - Sarah',
      Course: 'Data Science',
      Source: 'Instagram',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Leads');

  // Generate buffer
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  return buffer;
};

module.exports = {
  parseExcel,
  generateSampleTemplate,
};