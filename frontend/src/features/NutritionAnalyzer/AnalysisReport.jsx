import React from 'react';

export function AnalysisReport({ data }) {
    // Check if the essential data fields exist before proceeding
    if (!data ||!data.macronutrients) {
        return <p>Analysis report data is incomplete or corrupted.</p>;
    }

    // Destructure the clean, structured data from the Gemini API output
    const { dish_name, calories_kcal, serving_size_g, macronutrients, key_ingredients } = data;

    // The code you asked for: This transforms the macronutrients OBJECT 
    // into an array, which is necessary for creating the table rows using.map() [1, 2]
    const nutrientRows = Object.entries(macronutrients).map(([key, value]) => ({
        // key.replace(/_g$/, '').toUpperCase() cleans the key names 
        // (e.g., 'protein_g' becomes 'PROTEIN') for clean display.
        name: key.replace(/_g$/, '').toUpperCase(), 
        amount: value 
    }));
    
    return (
        <div className="analysis-report" style={styles.reportContainer}>
            <h2 style={styles.dishName}>Nutritional Analysis: {dish_name}</h2>
            <p style={styles.servingSize}>Estimated Serving Size: <strong>{serving_size_g} grams</strong></p>
            <h3 style={styles.calories}>Total Estimated Calories: <strong>{calories_kcal} kcal</strong></h3>
            
            {/* Start of the Nutritional Table */}
            <table style={styles.table}>
                <thead>
                    <tr style={styles.tableHeadRow}>
                        <th style={styles.tableHeader}>Nutrient</th>
                        <th style={styles.tableHeader}>Amount (g)</th>
                    </tr>
                </thead>
                <tbody>
                    {/* Iterate over the nutrientRows array to dynamically create each row [1, 2] */}
                    {nutrientRows.map((item, index) => (
                        <tr key={index} style={styles.tableRow}> 
                            <td style={styles.tableData}>{item.name}</td>
                            <td style={styles.tableData}>{item.amount.toFixed(1)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            <p style={styles.ingredients}>
                <strong>Identified Ingredients:</strong> {key_ingredients.join(', ')}
            </p>
        </div>
    );
}

// Basic Inline Styles for quick visualization (you should move these to a CSS file later)
const styles = {
    reportContainer: {
        marginTop: '25px', 
        border: '2px solid red', 
        padding: '20px', 
        borderRadius: '10px', 
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        fontFamily: 'Arial, sans-serif'
    },
    dishName: {
        color: '#333',
        borderBottom: '1px solid #ddd',
        paddingBottom: '10px',
        marginBottom: '10px'
    },
    servingSize: {
        margin: '5px 0',
        fontSize: '1em'
    },
    calories: {
        color: '#dc3545',
        fontSize: '1.6em',
        margin: '15px 0'
    },
    table: {
        width: '100%', 
        borderCollapse: 'collapse', 
        marginTop: '15px'
    },
    tableHeadRow: {
        backgroundColor: '#f1f1f1'
    },
    tableHeader: {
        border: '1px solid #ccc', 
        padding: '10px', 
        textAlign: 'left', 
        fontWeight: 'bold'
    },
    tableRow: {
        // Alternating row colors could be added here for better UX
    },
    tableData: {
        border: '1px solid #eee', 
        padding: '10px'
    },
    ingredients: {
        marginTop: '20px',
        fontSize: '0.9em',
        color: '#6c757d'
    }
};