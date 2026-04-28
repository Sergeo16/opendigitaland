import Navbar from '@/components/Navbar';
import NeedForm from '@/components/NeedForm';

export default function SubmitPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <NeedForm />
      </div>
    </main>
  );
}

