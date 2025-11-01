import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useChat } from '../../context/ChatContext';
import type { Product, Order, SiteSettings, PaymentMethod, ChatSession } from '../../types';
import AnimatedPage from '../../components/AnimatedPage';

type AdminTab = 'products' | 'orders' | 'chat' | 'settings' | 'payments';

const AdminPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTab>('products');
    
    const tabClasses = (tabName: AdminTab) => 
        `px-4 py-2 font-semibold rounded-md transition-colors text-sm ${
            activeTab === tabName 
            ? 'bg-brand-accent text-white' 
            : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
        }`;

    const renderContent = () => {
        switch(activeTab) {
            case 'products': return <ProductManager />;
            case 'orders': return <OrderManager />;
            case 'chat': return <ChatManager />;
            case 'settings': return <SiteSettingsManager />;
            case 'payments': return <PaymentSettingsManager />;
            default: return null;
        }
    }

    return (
        <AnimatedPage>
            <div className="container mx-auto px-6 py-12">
                <h1 className="text-4xl font-extrabold text-center text-brand-secondary tracking-tight mb-4">Admin Dashboard</h1>
                <div className="flex justify-center space-x-2 md:space-x-4 mb-10 border-b border-gray-800 pb-4">
                    <button onClick={() => setActiveTab('products')} className={tabClasses('products')}>Products</button>
                    <button onClick={() => setActiveTab('orders')} className={tabClasses('orders')}>Orders</button>
                    <button onClick={() => setActiveTab('chat')} className={tabClasses('chat')}>Live Chat</button>
                    <button onClick={() => setActiveTab('settings')} className={tabClasses('settings')}>Site Settings</button>
                    <button onClick={() => setActiveTab('payments')} className={tabClasses('payments')}>Payments</button>
                </div>
                <div>{renderContent()}</div>
            </div>
        </AnimatedPage>
    );
};

// Sub-components for each tab

const ProductManager: React.FC = () => {
    const { products, addProduct, updateProduct, deleteProduct } = useApp();
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    const handleSelectProduct = (product: Product) => {
        setSelectedProduct({ ...product });
        setIsCreating(false);
    };

    const handleCreateNew = () => {
        setSelectedProduct({
            id: '', name: '', description: '', price: 0, imageUrl: '', category: '', stock: 0, sizes: [], reviews: []
        });
        setIsCreating(true);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!selectedProduct) return;
        const { name, value } = e.target;
        
        if (name === 'sizes') {
            setSelectedProduct({ ...selectedProduct, [name]: value.split(',').map(s => Number(s.trim())).filter(s => !isNaN(s) && s > 0) });
        } else if (name === 'price' || name === 'stock') {
            setSelectedProduct({ ...selectedProduct, [name]: Number(value) });
        } else {
            setSelectedProduct({ ...selectedProduct, [name]: value });
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;
        
        if (isCreating) {
            const { id, reviews, ...newProductData } = selectedProduct;
            addProduct(newProductData);
        } else {
            updateProduct(selectedProduct);
        }
        
        setSelectedProduct(null);
        setIsCreating(false);
    };
    
    const handleDelete = (productId: string) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            deleteProduct(productId);
            if(selectedProduct?.id === productId) {
                setSelectedProduct(null);
            }
        }
    }
    
    const inputClasses = "w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-brand-accent focus:border-brand-accent";

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                <div className="flex justify-between items-center mb-4">
                   <h2 className="text-2xl font-bold">Products ({products.length})</h2>
                   <button onClick={handleCreateNew} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg text-sm">Add New</button>
                </div>
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-800 max-h-[70vh] overflow-y-auto">
                    <ul className="space-y-2">
                        {products.map(product => (
                            <li key={product.id} className={`p-3 rounded-md cursor-pointer flex justify-between items-center ${selectedProduct?.id === product.id ? 'bg-brand-accent' : 'bg-gray-800 hover:bg-gray-700'}`} onClick={() => handleSelectProduct(product)}>
                               <div>
                                  <p>{product.name}</p>
                                  <p className="text-xs text-gray-400">Stock: {product.stock}</p>
                               </div>
                               <button onClick={(e) => { e.stopPropagation(); handleDelete(product.id) }} className="text-red-500 hover:text-red-400 text-xs p-1">
                                   <i data-lucide="trash-2" className="w-4 h-4"></i>
                               </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="md:col-span-2">
                 <h2 className="text-2xl font-bold mb-4">{isCreating ? 'Create Product' : 'Edit Product'}</h2>
                {selectedProduct ? (
                    <form onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded-lg border border-gray-800 space-y-4">
                        <input type="text" name="name" value={selectedProduct.name} onChange={handleFormChange} placeholder="Product Name" className={inputClasses} required />
                        <textarea name="description" value={selectedProduct.description} onChange={handleFormChange} placeholder="Description" className={inputClasses} rows={4} required></textarea>
                        <div className="grid grid-cols-2 gap-4">
                           <input type="number" step="0.01" name="price" value={selectedProduct.price} onChange={handleFormChange} placeholder="Price" className={inputClasses} required />
                           <input type="number" name="stock" value={selectedProduct.stock} onChange={handleFormChange} placeholder="Stock" className={inputClasses} required />
                        </div>
                        <input type="text" name="imageUrl" value={selectedProduct.imageUrl} onChange={handleFormChange} placeholder="Image URL" className={inputClasses} required />
                        <input type="text" name="category" value={selectedProduct.category} onChange={handleFormChange} placeholder="Category" className={inputClasses} required />
                        <input type="text" name="sizes" value={selectedProduct.sizes.join(', ')} onChange={handleFormChange} placeholder="Sizes (comma-separated)" className={inputClasses} required />
                        <div className="flex justify-end space-x-4">
                            <button type="button" onClick={() => { setSelectedProduct(null); setIsCreating(false); }} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                            <button type="submit" className="bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-2 px-4 rounded-lg">{isCreating ? 'Create' : 'Save Changes'}</button>
                        </div>
                    </form>
                ) : (
                    <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center text-gray-400 h-full flex items-center justify-center">
                        <p>Select a product to edit or add a new one.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const OrderManager: React.FC = () => {
    const { orders, confirmOrder } = useApp();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                 <h2 className="text-2xl font-bold mb-4">Orders ({orders.length})</h2>
                 <div className="bg-gray-900 p-4 rounded-lg border border-gray-800 max-h-[70vh] overflow-y-auto">
                    <ul className="space-y-2">
                        {orders.map(order => (
                             <li key={order.id} className={`p-3 rounded-md cursor-pointer ${selectedOrder?.id === order.id ? 'bg-brand-accent' : 'bg-gray-800 hover:bg-gray-700'}`} onClick={() => setSelectedOrder(order)}>
                                <p className="font-semibold">{order.customerEmail}</p>
                                <p className="text-xs text-gray-400">{new Date(order.date).toLocaleString()}</p>
                                <p className={`text-xs font-bold ${order.status === 'Confirmed' ? 'text-green-400' : 'text-yellow-400'}`}>{order.status}</p>
                             </li>
                        ))}
                    </ul>
                 </div>
            </div>
            <div className="md:col-span-2">
                 <h2 className="text-2xl font-bold mb-4">Order Details</h2>
                 {selectedOrder ? (
                    <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
                        <p><strong>Order ID:</strong> {selectedOrder.id}</p>
                        <p><strong>Customer:</strong> {selectedOrder.customerEmail}</p>
                        <p><strong>Date:</strong> {new Date(selectedOrder.date).toLocaleString()}</p>
                        <p><strong>Payment:</strong> {selectedOrder.paymentMethod}</p>
                        <p><strong>Status:</strong> {selectedOrder.status}</p>
                        <h3 className="font-bold mt-4 mb-2">Items:</h3>
                        <ul className="text-sm list-disc list-inside">
                           {selectedOrder.items.map(item => <li key={item.id}>{item.name} (x{item.quantity})</li>)}
                        </ul>
                        <p className="font-bold text-lg mt-4 text-brand-accent">Total: ${(selectedOrder.totalPrice).toFixed(2)}</p>
                        {selectedOrder.status === 'Pending' && (
                            <button onClick={() => confirmOrder(selectedOrder.id)} className="mt-4 bg-green-600 text-white font-bold py-2 px-4 rounded-lg">Confirm Order</button>
                        )}
                    </div>
                 ) : (
                    <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center text-gray-400 h-full flex items-center justify-center">
                        <p>Select an order to view details.</p>
                    </div>
                 )}
            </div>
        </div>
    )
};

const ChatManager: React.FC = () => {
    const { allSessions, sendAdminMessage, getUnreadCountForSession, markAdminSessionAsRead } = useChat();
    const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
    const [replyText, setReplyText] = useState('');
    const chatBodyRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (selectedSession) {
            markAdminSessionAsRead(selectedSession.userEmail);
        }
    }, [selectedSession, markAdminSessionAsRead]);
    
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [selectedSession?.messages]);


    const handleSendReply = () => {
        if (replyText.trim() && selectedSession) {
            sendAdminMessage(selectedSession.userEmail, replyText);
            setReplyText('');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                 <h2 className="text-2xl font-bold mb-4">Conversations</h2>
                 <div className="bg-gray-900 p-4 rounded-lg border border-gray-800 max-h-[70vh] overflow-y-auto">
                    <ul className="space-y-2">
                        {allSessions.map(session => {
                             const unreadCount = getUnreadCountForSession(session.userEmail);
                             return (
                             <li key={session.userEmail} className={`p-3 rounded-md cursor-pointer ${selectedSession?.userEmail === session.userEmail ? 'bg-brand-accent' : 'bg-gray-800 hover:bg-gray-700'}`} onClick={() => setSelectedSession(session)}>
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold">{session.userEmail.split('@')[0]}</p>
                                    {unreadCount > 0 && <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{unreadCount}</span>}
                                </div>
                             </li>
                             )
                        })}
                    </ul>
                 </div>
            </div>
            <div className="md:col-span-2">
                <h2 className="text-2xl font-bold mb-4">Chat</h2>
                <div className="bg-gray-900 rounded-lg border border-gray-800 h-[70vh] flex flex-col">
                {selectedSession ? (
                    <>
                    <div ref={chatBodyRef} className="flex-1 p-4 overflow-y-auto space-y-4">
                        {selectedSession.messages.map(msg => (
                            <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs rounded-lg px-4 py-2 ${msg.sender === 'admin' ? 'bg-brand-accent text-white' : 'bg-gray-700 text-gray-200'}`}>
                                    <p>{msg.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-4 border-t border-gray-700 flex space-x-2">
                        <input type="text" value={replyText} onChange={e => setReplyText(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendReply()} placeholder="Type your reply..." className="flex-1 p-2 bg-gray-700 rounded-md" />
                        <button onClick={handleSendReply} className="bg-brand-accent text-white font-bold p-2 rounded-md">Send</button>
                    </div>
                    </>
                ) : (
                    <div className="text-center text-gray-400 h-full flex items-center justify-center"><p>Select a conversation to view chat.</p></div>
                )}
                </div>
            </div>
        </div>
    );
};

const SiteSettingsManager: React.FC = () => {
    const { siteSettings, updateSiteSettings } = useApp();
    const [settings, setSettings] = useState<SiteSettings>(siteSettings);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: name === 'shippingFee' ? Number(value) : value }));
    }
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateSiteSettings(settings);
        alert("Settings updated!");
    };
    
    const inputClasses = "w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-brand-accent focus:border-brand-accent";

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Site Settings</h2>
            <form onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded-lg border border-gray-800 max-w-2xl mx-auto space-y-4">
                <label className="block"><span className="text-gray-400">Shipping Fee ($)</span><input type="number" step="0.01" name="shippingFee" value={settings.shippingFee} onChange={handleChange} className={inputClasses} /></label>
                <label className="block"><span className="text-gray-400">Facebook URL</span><input type="text" name="facebookUrl" value={settings.facebookUrl} onChange={handleChange} className={inputClasses} /></label>
                <label className="block"><span className="text-gray-400">Twitter URL</span><input type="text" name="twitterUrl" value={settings.twitterUrl} onChange={handleChange} className={inputClasses} /></label>
                <label className="block"><span className="text-gray-400">Instagram URL</span><input type="text" name="instagramUrl" value={settings.instagramUrl} onChange={handleChange} className={inputClasses} /></label>
                <label className="block"><span className="text-gray-400">Contact Phone 1</span><input type="text" name="phone1" value={settings.phone1} onChange={handleChange} className={inputClasses} /></label>
                <label className="block"><span className="text-gray-400">Contact Phone 2</span><input type="text" name="phone2" value={settings.phone2} onChange={handleChange} className={inputClasses} /></label>
                <button type="submit" className="bg-brand-accent text-white font-bold py-2 px-6 rounded-lg">Save Settings</button>
            </form>
        </div>
    );
};

const PaymentSettingsManager: React.FC = () => {
    const { paymentMethods, addPaymentMethod, updatePaymentMethod, deletePaymentMethod } = useApp();
    const [editingMethod, setEditingMethod] = useState<PaymentMethod | Omit<PaymentMethod, 'id'> | null>(null);
    const isCreating = editingMethod && !('id' in editingMethod);

    const handleEdit = (method: PaymentMethod) => setEditingMethod({ ...method });
    const handleCreate = () => setEditingMethod({ name: '', accountName: '', accountNumber: '', enabled: true });
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!editingMethod) return;
        const { name, value, type, checked } = e.target;
        setEditingMethod(prev => ({ ...prev!, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingMethod) return;
        if (isCreating) {
            addPaymentMethod(editingMethod as Omit<PaymentMethod, 'id'>);
        } else {
            updatePaymentMethod(editingMethod as PaymentMethod);
        }
        setEditingMethod(null);
    };
    
    const handleDelete = (id: string) => {
        if (window.confirm("Delete this payment method?")) deletePaymentMethod(id);
    };

    if (editingMethod) {
        return (
            <div>
                 <h2 className="text-2xl font-bold mb-4">{isCreating ? 'Add Payment Method' : 'Edit Payment Method'}</h2>
                 <form onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded-lg border border-gray-800 max-w-2xl mx-auto space-y-4">
                     <input type="text" name="name" value={editingMethod.name} onChange={handleChange} placeholder="Method Name (e.g., EasyPaisa)" className="w-full p-2 bg-gray-700 rounded-md" required/>
                     <input type="text" name="accountName" value={editingMethod.accountName} onChange={handleChange} placeholder="Account Name / Title" className="w-full p-2 bg-gray-700 rounded-md" required/>
                     <input type="text" name="accountNumber" value={editingMethod.accountNumber} onChange={handleChange} placeholder="Account/Phone Number" className="w-full p-2 bg-gray-700 rounded-md" required/>
                     <label className="flex items-center space-x-2"><input type="checkbox" name="enabled" checked={editingMethod.enabled} onChange={handleChange} /><span>Enabled</span></label>
                     <div className="flex space-x-2"><button type="submit" className="bg-brand-accent px-4 py-2 rounded-md">Save</button><button type="button" onClick={() => setEditingMethod(null)} className="bg-gray-600 px-4 py-2 rounded-md">Cancel</button></div>
                 </form>
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Payment Methods</h2>
                <button onClick={handleCreate} className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg">Add New Method</button>
            </div>
            <div className="bg-gray-900 p-4 rounded-lg border border-gray-800 space-y-2">
                {paymentMethods.map(method => (
                    <div key={method.id} className="p-3 bg-gray-800 rounded-md flex justify-between items-center">
                        <div>
                            <p className="font-bold">{method.name} <span className={`text-xs ${method.enabled ? 'text-green-400' : 'text-red-400'}`}>{method.enabled ? 'Enabled' : 'Disabled'}</span></p>
                            <p className="text-sm text-gray-400">{method.accountName} - {method.accountNumber}</p>
                        </div>
                        <div className="space-x-2">
                            <button onClick={() => handleEdit(method)} className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm">Edit</button>
                            <button onClick={() => handleDelete(method.id)} className="bg-red-600 text-white px-3 py-1 rounded-md text-sm">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
};

export default AdminPage;