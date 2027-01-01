export interface PassField {
  key: string;
  label?: string;
  value: string | number;
  changeMessage?: string;
  textAlignment?: 'PKTextAlignmentLeft' | 'PKTextAlignmentCenter' | 'PKTextAlignmentRight' | 'PKTextAlignmentNatural';
}

export interface Barcode {
  format: 'PKBarcodeFormatQR' | 'PKBarcodeFormatPDF417' | 'PKBarcodeFormatAztec' | 'PKBarcodeFormatCode128';
  message: string;
  messageEncoding: string;
  altText?: string;
}

export interface PassJson {
  formatVersion: 1;
  passTypeIdentifier: string;
  teamIdentifier: string;
  serialNumber: string;
  organizationName: string;
  description: string;
  logoText: string;
  foregroundColor: string;
  backgroundColor: string;
  labelColor: string;
  webServiceURL?: string;
  authenticationToken?: string;
  barcodes: Barcode[];
  barcode?: Barcode; // Legacy iOS 8 backwards-compatibility
  storeCard?: {
    headerFields?: PassField[];
    primaryFields?: PassField[];
    secondaryFields?: PassField[];
    auxiliaryFields?: PassField[];
    backFields?: PassField[];
  };
  generic?: {
    headerFields?: PassField[];
    primaryFields?: PassField[];
    secondaryFields?: PassField[];
    auxiliaryFields?: PassField[];
    backFields?: PassField[];
  };
}

export interface WalletCredentialStatus {
  isConfigured: boolean;
  passTypeIdConfigured: boolean;
  passTypeIdValue?: string;
  teamIdConfigured: boolean;
  teamIdValue?: string;
  passCertConfigured: boolean;
  passCertValid?: boolean;
  passCertExpiresAt?: string;
  passCertSubject?: string;
  passKeyConfigured: boolean;
  passKeyValid?: boolean;
  wwdrCertConfigured: boolean;
  wwdrCertValid?: boolean;
  apnsConfigured: boolean;
  missingItems: string[];
  statusMessage: string;
}
