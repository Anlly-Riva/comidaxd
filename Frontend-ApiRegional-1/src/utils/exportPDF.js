import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';

export const exportToPDF = async (elementRef, filename, options = {}) => {
    const {
        format = 'a4',
        orientation = 'portrait',
        margin = 10
    } = options;

    try {
        if (!elementRef || !elementRef.current) {
            toast.error('❌ No hay contenido para exportar');
            return;
        }

        toast.loading('📄 Generando PDF...');

        // Capturar el elemento como imagen
        const canvas = await html2canvas(elementRef.current, {
            allowTaint: true,
            useCORS: true,
            scale: 2,
            logging: false
        });

        const imgData = canvas.toDataURL('image/png');

        // Crear documento PDF
        const pdf = new jsPDF({
            orientation,
            unit: 'mm',
            format,
            compress: true
        });

        const imgWidth = format === 'a4' 
            ? orientation === 'portrait' ? 190 : 277
            : 80; // Para boleta térmica

        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        // Agregar imagen al PDF
        pdf.addImage(imgData, 'PNG', margin, margin, imgWidth - (margin * 2), imgHeight);

        // Descargar PDF
        pdf.save(`${filename}.pdf`);

        toast.dismiss();
        toast.success('✅ PDF descargado correctamente');

    } catch (error) {
        console.error('Error al generar PDF:', error);
        toast.dismiss();
        toast.error('❌ Error al generar PDF');
    }
};

export default exportToPDF;
