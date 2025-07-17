import React from 'react';
import { Link } from 'react-router-dom';

interface NavItem {
    name: string;
    path: string;
}

const navItems: NavItem[] = [
    { name: '', path: '/' },
    { name: '', path: '/inventory' },
    { name: '', path: '/about' },
    { name: '', path: '/contact' }


];



interface User {
    id: number;
    name: string;
    role: string;
    purchasePrice: number;
    sellingPrice: number;
    tax: string;
    warranty: string;
    stock: number;
    includesTax: boolean;
    qty: number;
}

const users: User[] = [
    {
        id: 1,
        name: 'ZEB USB Headphone Supreme',
        role: 'Admin',
        purchasePrice: 500,
        sellingPrice: 750,
        tax: '18%',
        warranty: '1 Year',
        stock: 10,
        includesTax: true,
        qty: 1
    },
    {
        id: 2,
        name: 'UPS Battery Relicell',
        role: 'Editor',
        purchasePrice: 400,
        sellingPrice: 650,
        tax: '12%',
        warranty: '6 Months',
        stock: 15,
        includesTax: false,
        qty: 2
    },
    {
        id: 3,
        name: 'Uport HDMI Cable 3 Mtr',
        role: 'Editor',
        purchasePrice: 400,
        sellingPrice: 650,
        tax: '12%',
        warranty: '6 Months',
        stock: 15,
        includesTax: false,
        qty: 2
    },
    {
        id: 4,
        name: 'Uport HDMI Cable 10 Mtr',
        role: 'Viewer',
        purchasePrice: 300,
        sellingPrice: 500,
        tax: '5%',
        warranty: '3 Months',
        stock: 8,
        includesTax: true,
        qty: 3
    },
    {
        id: 5,
        name: 'Uport HDMI Cable 5 Mtr',
        role: 'Viewer',
        purchasePrice: 300,
        sellingPrice: 500,
        tax: '5%',
        warranty: '3 Months',
        stock: 8,
        includesTax: true,
        qty: 3
    },
    {
        id: 6,
        name: 'Uport HDMI Cable 15 Mtr',
        role: 'Viewer',
        purchasePrice: 300,
        sellingPrice: 500,
        tax: '5%',
        warranty: '3 Months',
        stock: 8,
        includesTax: true,
        qty: 3
    },
    {
        id: 7,
        name: 'KM3322W Wireless Combo',
        role: 'Viewer',
        purchasePrice: 350,
        sellingPrice: 520,
        tax: '5%',
        warranty: '3 Months',
        stock: 6,
        includesTax: true,
        qty: 2
    },
    {
        id: 8,
        name: 'Ant Esports Mousepad',
        role: 'Viewer',
        purchasePrice: 200,
        sellingPrice: 300,
        tax: '18%',
        warranty: '6 Months',
        stock: 12,
        includesTax: false,
        qty: 1
    },
    {
        id: 9,
        name: 'Logitech Wireless Mouse',
        role: 'Editor',
        purchasePrice: 450,
        sellingPrice: 700,
        tax: '18%',
        warranty: '1 Year',
        stock: 9,
        includesTax: true,
        qty: 2
    },
    {
        id: 10,
        name: 'Lenovo USB Keyboard',
        role: 'Admin',
        purchasePrice: 350,
        sellingPrice: 550,
        tax: '12%',
        warranty: '1 Year',
        stock: 7,
        includesTax: true,
        qty: 1
    }
];

const Inventory: React.FC = () => {
    return (
        <>
            {/* ✅ Navbar */}
            <nav style={navStyle}>
                <div style={logoStyle}>Parts</div>
                <ul style={ulStyle}>

                    <input className='bg-white' type="text" placeholder="Search.." />
                    <select>
                        <option value=""> Category </option>
                        <option value="High">High </option>
                        <option value="Medium">Medium </option>
                        <option value="Low">Low </option>
                    </select>

                    <button className='btn btn-outline-light'>Part supplier</button>
                    <button className=''>add</button>
                    <div>
                        <button style={{ border: '2px solid white', margin: '5px' }}>Low stock</button>

                    </div>



                    {navItems.map((item) => (
                        <li key={item.name} style={liStyle}>
                            <Link to={item.path} style={linkStyle}>
                                {item.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* ✅ Inventory Table */}
            <div className='top-0' style={{ padding: '20px', width: '100vw', height: '100vh', boxSizing: 'border-box', marginTop: '80px' }}>
                <div style={{ width: '100%', height: '90%', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Part</th>
                                <th style={thStyle}>Purchase Price</th>
                                <th style={thStyle}>Selling Price</th>
                                <th style={thStyle}>Tax</th>
                                <th style={thStyle}>Warranty</th>
                                <th style={thStyle}>Manage Stock</th>
                                <th style={thStyle}>Retail Includes Tax</th>
                                <th style={thStyle}>Qty</th>
                                <th style={thStyle}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} style={trStyle}>
                                    <td style={tdStyle}>{user.name}</td>
                                    <td style={tdStyle}>₹{user.purchasePrice}</td>
                                    <td style={tdStyle}>₹{user.sellingPrice}</td>
                                    <td style={tdStyle}>{user.tax}</td>
                                    <td style={tdStyle}>{user.warranty}</td>
                                    <td style={tdStyle}>{user.stock}</td>
                                    <td style={tdStyle}>{user.includesTax ? 'Yes' : 'No'}</td>
                                    <td style={tdStyle}>{user.qty}</td>
                                    <td style={tdStyle}>
                                        <button type='submit' style={tdStyle}>⚙️</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

// 🔧 Styles
const navStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '60px',
    backgroundColor: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    zIndex: 1000,
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
};

const logoStyle: React.CSSProperties = {
    color: 'black',
    fontSize: '20px',
    fontWeight: 'bold'
};

const ulStyle: React.CSSProperties = {
    display: 'flex',
    listStyle: 'none',
    gap: '20px',
    margin: 0,
    padding: 0
};

const liStyle: React.CSSProperties = {};

const linkStyle: React.CSSProperties = {
    color: '#fff',
    textDecoration: 'none',
    fontWeight: 500
};

const thStyle: React.CSSProperties = {
    border: '1px solid #ddd',
    padding: '12px',
    textAlign: 'left',
    whiteSpace: 'nowrap'
};

const tdStyle: React.CSSProperties = {
    border: '1px solid #ddd',
    padding: '10px',
    whiteSpace: 'nowrap',
    cursor: 'pointer'
};

const trStyle: React.CSSProperties = {
    background: '#fff'
};

const btnStyle: React.CSSProperties = {
    padding: '6px 12px',
    backgroundColor: '#0d6efd',
    color: '#fff',
    border: 'black',
    borderRadius: '4px',
    cursor: 'pointer'
};

export default Inventory;