export const downloadCatalog = () => {
  // Create a mock PDF catalog download
  const catalogContent = `
HVAC Professional Catalog 2024

=== Featured Products ===

1. Carrier 24ACC6 Central Air Conditioner
   - 16 SEER Efficiency Rating
   - 3 Ton Capacity
   - Price: $2,899.00

2. Trane XR15 Heat Pump
   - 15 SEER Cooling / 8.5 HSPF Heating
   - 3 Ton Capacity
   - Price: $3,299.00

3. Goodman GMEC96 Gas Furnace
   - 96% AFUE Efficiency
   - 80,000 BTU/Hr Input
   - Price: $1,899.00

4. Honeywell RTH9585WF Smart Thermostat
   - Wi-Fi Enabled
   - 7-Day Programmable
   - Price: $199.00

=== Contact Information ===
HVAC Pro Shop
Phone: (555) 123-4567
Email: info@hvacproshop.com
Website: hvacproshop.com

For detailed specifications and installation guides, 
visit our website or contact our technical support team.
`;

  const blob = new Blob([catalogContent], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = 'HVAC-Catalog-2024.txt';
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};