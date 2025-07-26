import React, { useRef } from "react";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";


const QuotationPrint: React.FC = () => {
    const printRef = useRef<HTMLDivElement>(null);

    const downloadPDF = async () => {
        const input = printRef.current;
        if (!input) return;

        const canvas = await html2canvas(input, {
            scale: 2,
            useCORS: true
        });

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgProps = pdf.getImageProperties(imgData);
        const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();

        while (heightLeft > 0) {
            position -= pdf.internal.pageSize.getHeight();
            pdf.addPage();
            pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
            heightLeft -= pdf.internal.pageSize.getHeight();
        }

        pdf.save("quotation.pdf");
    };

    const handlePrint = () => window.print();

    return (
        <div className="bg-white max-w-6xl mx-auto rounded shadow p-8 print:shadow-none print:rounded-none">
            <div className="flex flex-col items-center space-y-4">
                <div ref={printRef} className="w-full text-sm">
                    {/* Header */}
                    <div className="flex justify-between mb-4">
                        <div>
                            <h2 className="text-2xl font-bold">Megabyte Systems</h2>
                            <p>Pune, Maharashtra</p>
                        </div>
                        <div className="text-right">
                            <p><strong>GSTIN:</strong> 27AAdfafewsd</p>
                            <p><strong>Phone:</strong> 23456654</p>
                            <p><strong>Email:</strong> ertyhf@dfgd</p>
                            <p><strong>Website:</strong> www.localhost.com</p>
                        </div>
                    </div>

                    <hr className="mb-4" />
                    <h1 className="text-3xl font-bold text-center mb-6">Quotation</h1>

                    {/* Customer Info */}
                    <div className="mb-4">
                        <h2 className="font-semibold bg-gray-200 p-1">Customer Details</h2>
                        <div className="flex justify-between px-4">
                            <p><strong>Name:</strong> Amol</p>
                            <p><strong>Phone:</strong> 1425369870</p>
                            <p><strong>Email:</strong> amol@gmail.com</p>
                        </div>
                        <p className="px-4"><strong>Address:</strong> At Chhatrapati Sambhajinagar</p>
                    </div>

                    {/* Table */}
                    <div className="mb-4 overflow-x-auto">
                        <h2 className="font-semibold bg-gray-200 p-1">Quotation Details</h2>
                        <table className="w-full border border-gray-300 text-center">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="p-2 border">Description</th>
                                    <th className="p-2 border">Tax Code</th>
                                    <th className="p-2 border">Qty</th>
                                    <th className="p-2 border">Price</th>
                                    <th className="p-2 border">Disc</th>
                                    <th className="p-2 border">Tax</th>
                                    <th className="p-2 border">Tax Amt</th>
                                    <th className="p-2 border">Sub Total</th>
                                    <th className="p-2 border">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...Array(6)].map((_, i) => (
                                    <tr key={i}>
                                        <td className="p-2 border">Website Design</td>
                                        <td className="p-2 border">—</td>
                                        <td className="p-2 border">1</td>
                                        <td className="p-2 border">$800</td>
                                        <td className="p-2 border">—</td>
                                        <td className="p-2 border">SGST (9%) + CGST (9%)</td>
                                        <td className="p-2 border">$144</td>
                                        <td className="p-2 border">$800</td>
                                        <td className="p-2 border">$944</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end mb-4">
                        <table className="text-sm border border-gray-300">
                            <tbody>
                                <tr>
                                    <td className="p-2 border font-semibold">Total Amount</td>
                                    <td className="p-2 border">$4,800</td>
                                </tr>
                                <tr>
                                    <td className="p-2 border font-semibold">Total Tax</td>
                                    <td className="p-2 border">$864</td>
                                </tr>
                                <tr>
                                    <td className="p-2 border font-semibold">Grand Total</td>
                                    <td className="p-2 border">$5,664</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Terms */}
                    <div className="mb-4">
                        <h2 className="font-semibold bg-gray-200 p-1">Terms and Conditions</h2>
                        <ul className="list-disc pl-6">
                            <li>GST 18% extra</li>
                            <li>100% Payment in the name of M/S Candidate Name</li>
                            <li>Interest @24% PA on late payments</li>
                            <li>Delivery as per schedule & product availability</li>
                            <li>Advance payment as discussed</li>
                            <li>Orders once placed cannot be cancelled</li>
                            <li>Offer valid for 7 days from date of quotation</li>
                            <li>Contact us for further information</li>
                        </ul>
                    </div>

                    {/* Signature */}
                    <div className="flex justify-around pt-4">
                        <p>Customer Signature</p>
                        <p>Business Signature</p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 space-x-4 no-print">
                    <button
                        onClick={handlePrint}
                        className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded"
                    >
                        Print
                    </button>
                    <button
                        onClick={downloadPDF}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
                    >
                        Download PDF
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuotationPrint;
