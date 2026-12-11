import { useEffect, useState } from 'react';

import type { DataTableColumn } from '../../components/data-table/data-table';
import type { Product } from '../../features/product.types';
import type { StockMovement } from '../../features/stock-movement.types';
import { API_BASE_URL } from '../../shared/api-base-url';
import { authService } from '../../auth/AuthService';
import { productsApi } from '../../api/products-api';
import { warehousesApi } from '../../api/warehouses-api';

import DataTable from '../../components/data-table/data-table';
import MetricCard from '../../components/metric-card/metric-card';

export interface DailyMovement {
    day: string;
    in: number;
    out: number;
}

export interface Dashboard {
    productCount: number;
    totalStockValue: number;
    lowStockProductCount: number;
    lowStockProducts: Product[];
    recentMovements: StockMovement[];
    movementsByDay: DailyMovement[];
    generatedAtUtc: string;
}

function MovementsChart({ data }: { data: DailyMovement[] }) {
    const days = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setUTCHours(0, 0, 0, 0);
        date.setUTCDate(date.getUTCDate() - 29 + i);
        return date.toISOString().slice(0, 10);
    });
    const byDay = new Map(data.map((item) => [item.day.slice(0, 10), item]));
    const rows = days.map((key) => ({ key, in: byDay.get(key)?.in ?? 0, out: byDay.get(key)?.out ?? 0 }));
    const max = Math.max(1, ...rows.flatMap((row) => [row.in, row.out]));

    const width = 720;
    const height = 200;
    const slot = width / days.length;
    const barWidth = slot * 0.35;

    return (
        <>
            <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Entrées et sorties des 30 derniers jours">
                {rows.map((row, i) => {
                    const x = i * slot + slot * 0.15;
                    const inHeight = (row.in / max) * height;
                    const outHeight = (row.out / max) * height;
                    return (
                        <g key={row.key}>
                            <rect x={x} y={height - inHeight} width={barWidth} height={inHeight} fill="#2563eb">
                                <title>{`${row.key} : ${row.in} entrée(s)`}</title>
                            </rect>
                            <rect x={x + barWidth} y={height - outHeight} width={barWidth} height={outHeight} fill="#f59e0b">
                                <title>{`${row.key} : ${row.out} sortie(s)`}</title>
                            </rect>
                        </g>
                    );
                })}
            </svg>
            <p className="detail">
                <span style={{ color: '#2563eb' }}>■</span> Entrées &nbsp;
                <span style={{ color: '#f59e0b' }}>■</span> Sorties
            </p>
        </>
    );
}

const lowStockColumns: DataTableColumn[] = [
    { key: 'name', label: 'Produit' },
    { key: 'categoryName', label: 'Catégorie' },
    { key: 'stock', label: 'Stock' },
    { key: 'lowStockThreshold', label: 'Seuil' },
];

type TopProductRow = Product & { stockValue: number };

const topProductColumns: DataTableColumn[] = [
    { key: 'name', label: 'Produit' },
    { key: 'price', label: 'Prix unitaire' },
    { key: 'stock', label: 'Stock' },
    { key: 'stockValue', label: 'Valeur du stock' },
];

const movementColumns: DataTableColumn[] = [
    { key: 'date', label: 'Date' },
    { key: 'productName', label: 'Produit' },
    { key: 'warehouseName', label: 'Entrepôt' },
    { key: 'type', label: 'Type' },
    { key: 'delta', label: 'Variation' },
];

const currency = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

async function fetchDashboard(): Promise<Dashboard> {
    const headers = new Headers({ Accept: 'application/json' });
    const token = authService.getToken();

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE_URL}/dashboard`, { headers });

    if (response.status === 401) {
        authService.logout();
    }

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    return (await response.json()) as Dashboard;
}

export function DashboardPage() {
    const [dashboard, setDashboard] = useState<Dashboard | null>(null);
    const [topProducts, setTopProducts] = useState<TopProductRow[]>([]);
    const [categoryValues, setCategoryValues] = useState<{ name: string; value: number }[]>([]);
    const [warehouseCount, setWarehouseCount] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        warehousesApi
            .getAll()
            .then((warehouses) => {
                if (!cancelled) {
                    setWarehouseCount(warehouses.length);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    console.error('Impossible de récupérer les entrepôts.', error);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        productsApi
            .getAll()
            .then((products) => {
                if (!cancelled) {
                    const rows = products
                        .map((product) => ({ ...product, stockValue: product.price * product.stock }))
                        .sort((a, b) => b.stockValue - a.stockValue);
                    const totals = new Map<string, number>();

                    rows.forEach((row) => totals.set(row.categoryName, (totals.get(row.categoryName) ?? 0) + row.stockValue));
                    setTopProducts(rows.slice(0, 5));
                    setCategoryValues(
                        [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
                    );
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    console.error('Impossible de récupérer les produits.', error);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        fetchDashboard()
            .then((result) => {
                if (!cancelled) {
                    setDashboard(result);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    console.error('Impossible de récupérer le tableau de bord.', error);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section className="page">
            <header className="page-head">
                <div>
                    <p className="eyebrow">ACCUEIL</p>
                    <h1>Tableau de bord</h1>
                    <p className="lede">Vue d'ensemble de votre inventaire.</p>
                </div>
            </header>

            <section className="dash-grid">
                <MetricCard label="Produits" value={dashboard?.productCount ?? '—'} />
                <MetricCard
                    label="Valeur du stock"
                    value={dashboard ? currency.format(dashboard.totalStockValue) : '—'}
                />
                <MetricCard
                    label="Stock faible"
                    value={dashboard?.lowStockProductCount ?? '—'}
                    detail="Produits au seuil ou en dessous"
                />
                <MetricCard label="Entrepôts" value={warehouseCount ?? '—'} />
            </section>

            <section className="card card-body flush">
                <DataTable columns={lowStockColumns} rows={dashboard?.lowStockProducts ?? []} />
            </section>

            <section className="card card-body flush">
                <DataTable columns={topProductColumns} rows={topProducts} />
            </section>

            <section className="card card-body">
                <h2>Mouvements des 30 derniers jours</h2>
                <MovementsChart data={dashboard?.movementsByDay ?? []} />
            </section>

            <section className="card card-body">
                <h2>Valeur du stock par catégorie</h2>
                {categoryValues.map((category) => (
                    <div key={category.name} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
                        <span style={{ width: 160 }}>{category.name}</span>
                        <div style={{ flex: 1, background: '#e5e7eb', borderRadius: 4 }}>
                            <div
                                style={{
                                    width: `${(category.value / Math.max(1, ...categoryValues.map((c) => c.value))) * 100}%`,
                                    background: '#2563eb',
                                    height: 16,
                                    borderRadius: 4,
                                }}
                            />
                        </div>
                        <span>{currency.format(category.value)}</span>
                    </div>
                ))}
            </section>

            <section className="card card-body flush">
                <DataTable columns={movementColumns} rows={dashboard?.recentMovements ?? []} />
            </section>
        </section>
    );
}
