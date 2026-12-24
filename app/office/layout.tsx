/** Office pages hold customer data, so none of them may ever be saved at build time. */
export const dynamic = 'force-dynamic';
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
