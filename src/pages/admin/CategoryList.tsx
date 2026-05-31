import { useState, useEffect } from 'react';
import { Layers, Loader2, Plus, Edit2, Trash2, FolderTree } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';

interface CategoryRecord {
    id: number;
    name: string;
    slug: string;
    parent_id: number | null;
    parent?: CategoryRecord;
    subcategories?: CategoryRecord[];
}

const CategoryList = () => {
    const [categories, setCategories] = useState<CategoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
    const [formData, setFormData] = useState<{name: string, parent_id: string | number}>({
        name: '',
        parent_id: ''
    });

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const res = await api.get('/categories');
            if (res.data.success) {
                setCategories(res.data.data);
            }
        } catch (err) {
            console.error('Failed to load categories', err);
            toast.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCategories(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                parent_id: formData.parent_id ? Number(formData.parent_id) : null
            };

            if (editingCategory) {
                await api.put(`/categories/${editingCategory.id}`, payload);
                toast.success('Category updated successfully');
            } else {
                await api.post('/categories', payload);
                toast.success('Category created successfully');
            }
            setIsModalOpen(false);
            setEditingCategory(null);
            setFormData({ name: '', parent_id: '' });
            fetchCategories();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleEdit = (c: CategoryRecord) => {
        setEditingCategory(c);
        setFormData({
            name: c.name,
            parent_id: c.parent_id || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this category? Make sure no products are attached.')) return;
        try {
            await api.delete(`/categories/${id}`);
            toast.success('Category deleted');
            fetchCategories();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Delete failed');
        }
    };

    const getParentName = (parentId: number | null) => {
        if (!parentId) return null;
        const parent = categories.find(c => c.id === parentId);
        return parent ? parent.name : null;
    };

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-[1200px]">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
                        <Layers className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                        <h1 className="font-display text-xl md:text-2xl font-bold">Categories</h1>
                        <p className="text-xs text-muted-foreground">{categories.length} categories registered</p>
                    </div>
                </div>
                <button
                    onClick={() => { setEditingCategory(null); setFormData({ name: '', parent_id: '' }); setIsModalOpen(true); }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-all shadow-brand/20 shadow-lg"
                >
                    <Plus className="h-4 w-4" /> Add Category
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {categories.map(c => {
                        const parentName = getParentName(c.parent_id);
                        return (
                            <div key={c.id} className="bg-card rounded-xl border border-border shadow-sm p-4 hover:shadow-md transition-all group flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg">{c.name}</h3>
                                        <p className="text-xs text-muted-foreground">{c.slug}</p>
                                    </div>
                                    <div className="flex gap-1 ml-2">
                                        <button onClick={() => handleEdit(c)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-brand/10 hover:text-brand transition-colors">
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {parentName && (
                                    <div className="flex items-center gap-1.5 mt-auto pt-3 text-xs text-muted-foreground">
                                        <FolderTree className="h-3.5 w-3.5" />
                                        <span>Parent: <span className="font-medium text-foreground">{parentName}</span></span>
                                    </div>
                                )}
                                {!parentName && c.subcategories && c.subcategories.length > 0 && (
                                    <div className="flex items-center gap-1.5 mt-auto pt-3 text-xs text-muted-foreground">
                                        <Layers className="h-3.5 w-3.5" />
                                        <span>{c.subcategories.length} Subcategories</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {categories.length === 0 && (
                        <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-2xl">
                            <Layers className="h-10 w-10 mx-auto text-muted-foreground/20 mb-3" />
                            <p className="text-muted-foreground">No categories defined yet.</p>
                        </div>
                    )}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in duration-200">
                        <h2 className="text-xl font-bold mb-4">{editingCategory ? 'Edit Category' : 'Add New Category'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Category Name</label>
                                <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand"
                                    placeholder="e.g. Electronics" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Parent Category (Optional)</label>
                                <select 
                                    value={formData.parent_id} 
                                    onChange={e => setFormData({ ...formData, parent_id: e.target.value })}
                                    className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand"
                                >
                                    <option value="">-- None (Top Level) --</option>
                                    {categories
                                        .filter(c => c.id !== editingCategory?.id)
                                        .map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-muted transition-colors">
                                    Cancel
                                </button>
                                <button type="submit"
                                    className="flex-1 px-4 py-2 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors shadow-lg shadow-brand/20">
                                    {editingCategory ? 'Save Changes' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CategoryList;
