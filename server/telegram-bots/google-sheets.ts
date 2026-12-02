import { google } from 'googleapis';
import credentials from '@/creds.json';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

/** Shared Google Sheets client for the optional bots. */
export function getSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });

  return google.sheets({ version: 'v4', auth });
}
