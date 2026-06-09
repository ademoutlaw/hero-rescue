// index.js - Initializing the cloud connection
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://wytuyjvtydtanxgtrghe.supabase.co';
// The public anon key is safe to expose in your frontend code
const SUPABASE_ANON_KEY =
	'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dHV5anZ0eWR0YW54Z3RyZ2hlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MzA2OTgsImV4cCI6MjA5NjUwNjY5OH0.nPWha09qeJdQITdz6Y3aTMWR3tnxJyTfv9PVOzPodtk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// Database password: `rKVBFlcIvvokmWFD`
// Project URL: https://wytuyjvtydtanxgtrghe.supabase.co
// Publishable key sb_publishable_xnPq6yFHYjUpYPAu-NbdWQ_v2gwOz31
