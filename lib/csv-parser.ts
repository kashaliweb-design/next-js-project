// CSV Parser for bulk certificate upload

interface CSVRow {
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  room_number?: string;
  personalized_message?: string;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
  row: CSVRow;
}

export function parseCSVText(csvText: string): CSVRow[] {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
  
  const rows: CSVRow[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const row: any = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    
    rows.push(row as CSVRow);
  }
  
  return rows;
}

export function validateRow(row: CSVRow, index: number): ValidationResult {
  const errors: string[] = [];
  
  // Required fields
  if (!row.guest_name || row.guest_name.trim() === '') {
    errors.push(`Row ${index + 1}: Guest name is required`);
  }
  
  if (!row.guest_email || row.guest_email.trim() === '') {
    errors.push(`Row ${index + 1}: Guest email is required`);
  } else if (!isValidEmail(row.guest_email)) {
    errors.push(`Row ${index + 1}: Invalid email format`);
  }
  
  if (!row.check_in_date || row.check_in_date.trim() === '') {
    errors.push(`Row ${index + 1}: Check-in date is required`);
  } else if (!isValidDate(row.check_in_date)) {
    errors.push(`Row ${index + 1}: Invalid check-in date format (use YYYY-MM-DD)`);
  }
  
  if (!row.check_out_date || row.check_out_date.trim() === '') {
    errors.push(`Row ${index + 1}: Check-out date is required`);
  } else if (!isValidDate(row.check_out_date)) {
    errors.push(`Row ${index + 1}: Invalid check-out date format (use YYYY-MM-DD)`);
  }
  
  // Date logic validation
  if (row.check_in_date && row.check_out_date && isValidDate(row.check_in_date) && isValidDate(row.check_out_date)) {
    const checkIn = new Date(row.check_in_date);
    const checkOut = new Date(row.check_out_date);
    
    if (checkOut <= checkIn) {
      errors.push(`Row ${index + 1}: Check-out date must be after check-in date`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    row
  };
}

export function validateAllRows(rows: CSVRow[]): {
  validRows: CSVRow[];
  invalidRows: ValidationResult[];
  totalErrors: number;
} {
  const validRows: CSVRow[] = [];
  const invalidRows: ValidationResult[] = [];
  let totalErrors = 0;
  
  rows.forEach((row, index) => {
    const result = validateRow(row, index);
    
    if (result.valid) {
      validRows.push(row);
    } else {
      invalidRows.push(result);
      totalErrors += result.errors.length;
    }
  });
  
  return { validRows, invalidRows, totalErrors };
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function calculateMetrics(nights: number) {
  return {
    water_saved: nights * 150,
    energy_saved: nights * 25,
    carbon_offset: nights * 15,
    trees_equivalent: nights * 0.5
  };
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidDate(dateString: string): boolean {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
}

export function generateCSVTemplate(): string {
  const headers = [
    'guest_name',
    'guest_email',
    'check_in_date',
    'check_out_date',
    'room_number',
    'personalized_message'
  ];
  
  const exampleRows = [
    [
      'John Doe',
      'john.doe@example.com',
      '2024-01-15',
      '2024-01-18',
      '101',
      'Thank you for choosing eco-friendly options!'
    ],
    [
      'Jane Smith',
      'jane.smith@example.com',
      '2024-01-20',
      '2024-01-23',
      '205',
      'We appreciate your commitment to sustainability.'
    ]
  ];
  
  const csv = [
    headers.join(','),
    ...exampleRows.map(row => row.join(','))
  ].join('\n');
  
  return csv;
}

export function downloadCSVTemplate() {
  const csv = generateCSVTemplate();
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'certificate-upload-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
