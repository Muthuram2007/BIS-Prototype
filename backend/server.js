const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "BIS Backend API is running!"
    });
});
app.get("/api/standards", (req, res) => {
    res.json([
        {
            id: 1,
            name: "IS 302",
            title: "Safety of Household Electrical Appliances"
        },
        {
            id: 2,
            name: "IS 456",
            title: "Plain and Reinforced Concrete"
        }
    ]);
});
app.get("/api/certifications", (req, res) => {
    res.json([
        {
            id: 1,
            name: "ISI Mark",
            description: "Indicates that a product conforms to the relevant Indian Standard."
        },
        {
            id: 2,
            name: "BIS Certification",
            description: "Confirms that a product meets applicable BIS requirements."
        }
    ]);
});
app.get("/api/hallmarking", (req, res) => {
    res.json([
        {
            id: 1,
            name: "Gold Hallmark",
            description: "Shows the purity of gold jewellery."
        },
        {
            id: 2,
            name: "Silver Hallmark",
            description: "Shows the purity of silver articles."
        }
    ]);
});
app.get("/api/testing-requirements", (req, res) => {
    res.json([
        {
            id: 1,
            product: "Electrical Appliances",
            requirement: "Safety and performance testing"
        },
        {
            id: 2,
            product: "Gold Jewellery",
            requirement: "Purity and hallmark testing"
        }
    ]);
});
app.get("/api/laboratories", (req, res) => {
    res.json([
        {
            id: 1,
            name: "BIS Central Laboratory",
            location: "New Delhi",
            services: "Product testing and certification"
        },
        {
            id: 2,
            name: "BIS Southern Regional Laboratory",
            location: "Chennai",
            services: "Material and product testing"
        }
    ]);
});
app.post("/api/questions", (req, res) => {
    const { question } = req.body;

    if (!question) {
        return res.status(400).json({
            error: "Question is required"
        });
    }

    res.json({
        question: question,
        answer: "This is a BIS prototype answer. BIS standards and requirements will be provided based on the submitted question.",
        source: "BIS Standards Database"
    });
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`BIS Backend running on http://localhost:${PORT}`);
});