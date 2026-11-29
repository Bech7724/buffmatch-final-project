import BuffMatch from './BuffMatch';
import { loadClubs } from '../lib/catalog';
export const dynamic = 'force-dynamic';
export default async function Home() { const clubs = await loadClubs(); return <BuffMatch clubs={clubs}/>; }
