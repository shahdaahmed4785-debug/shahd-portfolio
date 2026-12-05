import {publicContent} from '../lib/db';import Portfolio from '../components/Portfolio';
export const dynamic='force-dynamic';export default async function Page(){return <Portfolio c={await publicContent()}/>}
