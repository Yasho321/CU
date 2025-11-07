import Invoice from "../models/invoice.model.js";
import { Queue } from "bullmq";
import "dotenv/config";
import { Parser } from "json2csv";


const invoiceQueue = new Queue("invoice", {
  connection: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
});

export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find();
    return res.status(200).json({
      success: true,
      data: invoices,
      message: "Invoices fetched successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching invoices",
    });
  }
};

export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    return res.status(200).json({
      success: true,
      data: invoice,
      message: "Invoice fetched successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching invoice",
    });
  }
};

export const getRejectedInvoice = async (req, res) => {
  try {
    const rejectedInvoices = await Invoice.find({ status: "rejected" });
    return res.status(200).json({
      success: true,
      data: rejectedInvoices,
      message: "Rejected invoices fetched successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error fetching rejected invoices",
    });
  }
};




export const approveItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Invoice.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    item.status = "processed";
    item.review.humanReviewNeeded = false;
    await item.save();
    res.status(200).json({ message: "Item approved successfully", item });
  } catch (error) {
    console.error("Error approving item:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

export const rejectItem = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    invoice.status = "rejected";
    invoice.review.humanReviewNeeded = false;
    await invoice.save();
    res.status(200).json({ message: "Invoice rejected successfully", invoice });
  } catch (error) {
    console.error("Error rejecting invoice:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


export const exportAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find();
    if (!invoices || invoices.length === 0) {
      return res.status(404).json({ message: "No invoices found" });
    }

    const invoiceData = invoices.map(inv => ({
      id: inv._id,
      customerName: inv.customerName,
      amount: inv.amount,
      status: inv.status,
      date: inv.createdAt,
    }));

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(invoiceData);

    res.header("Content-Type", "text/csv");
    res.attachment("invoices.csv");

    res.send(csv);

  } catch (error) {
    console.error("Error exporting invoices:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


export const getInvoiceForHumanReview = async (req , res , next) => {

    try {
   

    const invoice = await Invoice.find({"review.humanReviewNeeded" : true});


    return res.status(200).json(
      {
        status : "Success" ,
        invoice
      }
    );
  } catch (error) {
    console.error("Error fetching invoice for human review:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }

}

export const getInvoicesByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.body;

    let start, end;

    // ✅ If user provides custom date range
    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);

      // include entire end date
      end.setHours(23, 59, 59, 999);
    } else {
      // ✅ Default to current month
      const now = new Date();
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
    }

    // ✅ Convert invoiceDetails.date string to comparable Date
    // We assume invoiceDetails.date stored YYYY-MM-DD
    const invoices = await Invoice.find({
      "invoiceDetails.date": {
        $gte: start.toISOString().split("T")[0],
        $lte: end.toISOString().split("T")[0],
      },
    }).sort({ "invoiceDetails.date": 1 });

    return res.status(200).json({
      success: true,
      count: invoices.length,
      startDate: start,
      endDate: end,
      invoices,
    });
  } catch (error) {
    console.error("Error fetching invoices by date range:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching invoices",
    });
  }
};