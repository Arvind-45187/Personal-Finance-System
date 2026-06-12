import { ResponsiveSankey } from '@nivo/sankey';

const EmptyState = () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>💸</div>
        <div style={{ color: 'var(--text-muted)' }}>Not enough data for Money Flow</div>
    </div>
);

export default function SankeyChart({ incomeData, expenseData }) {
    // Generate nodes and links from raw data
    // Assuming incomeData is an object like { Salary: 5000, Custom: 200 }
    // Assuming expenseData is an object like { Food: 1000, Transport: 500 }

    const incEntries = Object.entries(incomeData || {});
    const expEntries = Object.entries(expenseData || {});

    // If no data, return empty state
    if (incEntries.length === 0 && expEntries.length === 0) return <EmptyState />;

    let nodes = [];
    let links = [];

    const totalIncome = incEntries.reduce((a, b) => a + b[1], 0);
    const totalExpense = expEntries.reduce((a, b) => a + b[1], 0);
    const savings = Math.max(0, totalIncome - totalExpense);

    // Add Income node
    nodes.push({ id: 'Income', nodeColor: 'var(--success)' });

    // Add Expenses node and Savings Node
    nodes.push({ id: 'Expenses', nodeColor: 'var(--accent-orange)' });
    nodes.push({ id: 'Savings', nodeColor: 'var(--primary-light)' });

    // Link: Income -> Expenses
    // Link: Income -> Savings
    if (totalExpense > 0) links.push({ source: 'Income', target: 'Expenses', value: totalExpense });
    if (savings > 0) links.push({ source: 'Income', target: 'Savings', value: savings });

    // Add individual expense categories
    expEntries.forEach(([cat, val]) => {
        nodes.push({ id: cat, nodeColor: 'var(--text-secondary)' });
        links.push({ source: 'Expenses', target: cat, value: val });
    });

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveSankey
                data={{ nodes, links }}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                align="justify"
                colors={(node) => node.nodeColor}
                nodeOpacity={1}
                nodeHoverOthersOpacity={0.3}
                nodeThickness={18}
                nodeSpacing={24}
                nodeBorderWidth={0}
                nodeBorderRadius={3}
                linkOpacity={0.2}
                linkHoverOthersOpacity={0.1}
                linkContract={3}
                enableLinkGradient={true}
                labelPosition="outside"
                labelOrientation="horizontal"
                labelPadding={16}
                labelTextColor={{
                    from: 'color',
                    modifiers: [['darker', 1.5]]
                }}
                theme={{
                    labels: { text: { fontSize: 13, fontFamily: 'var(--font-sans)', fill: 'var(--text-primary)' } },
                    tooltip: { container: { background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 13 } }
                }}
            />
        </div>
    );
}
