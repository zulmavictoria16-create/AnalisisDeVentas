import React, { useCallback } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { SalesRecord } from '../types';
import { parse, isValid } from 'date-fns';

interface FileUploadProps {
  onDataLoaded: (data: SalesRecord[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [error, setError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        if (jsonData.length === 0) {
          setError('El archivo está vacío.');
          return;
        }

        // Helper to normalize column names
        const normalize = (str: string) => 
          str.toLowerCase()
             .normalize("NFD")
             .replace(/[\u0300-\u036f]/g, "")
             .trim()
             .replace(/\s+/g, '_');

        const processedData: SalesRecord[] = jsonData.map((row) => {
          // Map keys to normalized versions
          const normalizedRow: any = {};
          Object.keys(row).forEach(key => {
            normalizedRow[normalize(key)] = row[key];
          });

          // Date parsing logic
          let rawDate = normalizedRow.fecha;
          let date: Date;
          if (rawDate instanceof Date) {
            date = rawDate;
          } else {
            const dateStr = String(rawDate || '');
            date = parse(dateStr, 'yyyy-MM-dd', new Date());
            if (!isValid(date)) date = parse(dateStr, 'dd/MM/yyyy', new Date());
            if (!isValid(date)) date = parse(dateStr, 'MM/dd/yyyy', new Date());
            if (!isValid(date)) date = new Date(dateStr); // Fallback to native
          }

          // Numeric parsing helper
          const parseNum = (val: any) => {
            if (typeof val === 'number') return val;
            let str = String(val || '0').trim();
            
            // Remove currency symbols and spaces
            str = str.replace(/[$\s]/g, '');

            // Handle Latin format: 1.234,56 -> 1234.56
            if (str.includes('.') && str.includes(',')) {
              if (str.lastIndexOf('.') < str.lastIndexOf(',')) {
                str = str.replace(/\./g, '').replace(',', '.');
              } else {
                str = str.replace(/,/g, '');
              }
            } else if (str.includes(',') && !str.includes('.')) {
              // If only comma exists, check if it's likely a decimal separator (e.g., 12,50)
              // or thousands separator (e.g., 1,234)
              // In Colombia, comma is often decimal.
              const parts = str.split(',');
              if (parts[1].length === 3 && parts[0].length > 0) {
                // Likely thousands separator: 1,234
                str = str.replace(',', '');
              } else {
                // Likely decimal separator: 12,50
                str = str.replace(',', '.');
              }
            }
            
            const cleaned = str.replace(/[^0-9.-]+/g, "");
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
          };

          return {
            Cliente: String(normalizedRow.cliente || normalizedRow.customer || '').trim(),
            País: String(normalizedRow.pais || normalizedRow.country || normalizedRow.nacion || normalizedRow.region || normalizedRow.ubicacion || normalizedRow.location || normalizedRow.ciudad || normalizedRow.city || '').trim(),
            Canal: String(normalizedRow.canal || normalizedRow.channel || '').trim(),
            "Forma de pago": String(normalizedRow.forma_de_pago || normalizedRow.pago || normalizedRow.payment || normalizedRow.metodo_pago || '').trim(),
            Producto: String(normalizedRow.producto || normalizedRow.product || normalizedRow.item || normalizedRow.articulo || '').trim(),
            Vendedor: String(normalizedRow.vendedor || normalizedRow.seller || normalizedRow.agent || normalizedRow.comercial || '').trim(),
            Fecha: isValid(date) ? date : new Date(),
            Ventas: parseNum(normalizedRow.ventas || normalizedRow.venta || normalizedRow.sales || normalizedRow.amount || normalizedRow.monto || normalizedRow.total || 0),
            Cantidad: parseNum(normalizedRow.cantidad || normalizedRow.quantity || normalizedRow.units || normalizedRow.unidades || 0),
          };
        });

        // Check if we actually got any sales data
        const hasVentas = processedData.some(d => d.Ventas > 0);
        if (!hasVentas) {
          setError('No se detectaron valores en la columna "Ventas". Verifica los nombres de las columnas.');
          return;
        }

        onDataLoaded(processedData);
        setError(null);
      } catch (err) {
        console.error(err);
        setError('Error al procesar el archivo. Asegúrate de que el formato sea correcto.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300 flex flex-col items-center justify-center
          ${isDragging ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 hover:border-gray-300 bg-white'}
        `}
      >
        <div className="bg-blue-100 p-4 rounded-full mb-6">
          <FileSpreadsheet className="w-10 h-10 text-blue-600" />
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Cargar Análisis de Ventas</h3>
        <p className="text-gray-500 text-center mb-8 max-w-sm">
          Arrastra tu archivo Excel (.xlsx, .xls) o CSV aquí, o haz clic para seleccionar uno de tu equipo.
        </p>

        <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm inline-flex items-center gap-2">
          <Upload className="w-4 h-4" />
          Seleccionar Archivo
          <input type="file" className="hidden" accept=".xlsx, .xls, .csv" onChange={onFileChange} />
        </label>

        <div className="mt-8 flex gap-4 text-xs text-gray-400 font-medium uppercase tracking-wider">
          <span>Cliente</span>
          <span>País</span>
          <span>Canal</span>
          <span>Ventas</span>
          <span>Fecha</span>
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
