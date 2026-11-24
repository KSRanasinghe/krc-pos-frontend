import { login } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import logoUrl from '@/assets/logo.svg'
import bgUrl from '@/assets/login-bg.svg'
import { Eye, EyeClosed } from 'lucide-react'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPW, setShowPW] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    const loginPromise = login({ username, password });

    toast.promise(loginPromise, {
      loading: 'Please Wait...',
      success: 'Login Successful.',
      error: 'Invalid Credentials.'
    });

    try {
      const response = await loginPromise;
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      navigate('/');
    } catch (error) {
      console.log(error);
    }
  }


  return (
    // everything centered on one screen now, background image peeking through a tinted color layer
    <div
      className='relative min-h-screen w-full flex items-center justify-center bg-cover bg-center overflow-hidden'
      style={{ backgroundImage: `url(${bgUrl})` }}
    >
      {/* this sits on top of the background image - semi transparent so the image still shows through */}
      <div className='absolute inset-0 bg-linear-to-br from-emerald-600/40 via-teal-600/35 to-emerald-900/45'></div>

      {/* everything below needs z-10 so it shows above the two layers above */}
      <div className='relative z-10 w-full max-w-sm px-4 flex flex-col items-center'>
        <img src={logoUrl} className='w-16 h-16 mb-3 drop-shadow-lg' alt='logo' />

        {/* brand name in a gradient, mixing our 2 main colors */}
        <h1 className='font-outfit font-bold text-4xl text-center tracking-tight mb-1 bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent'>
          KR Creations POS
        </h1>
        <p className='text-sm text-muted-foreground text-center mb-6'>Point of sale for your design studio</p>

        <Card className='w-full pb-0 rounded-3xl border-0 bg-white/90 shadow-xl ring-1 ring-black/5 backdrop-blur-sm'>
          <CardHeader className='gap-1'>
            {/* no need for font-outfit here anymore, every title uses it by default now */}
            <CardTitle className='text-xl font-semibold'>Welcome back</CardTitle>
            <p className='text-sm text-muted-foreground'>Login to your account to continue</p>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className='space-y-4 pb-6'>
              <Field>
                <FieldLabel>Username</FieldLabel>
                <Input
                  id='username'
                  type='text'
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Password</FieldLabel>
                <InputGroup className='pl-4'>
                  <InputGroupInput
                    id='password'
                    type={showPW ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)} />
                  <InputGroupAddon align='inline-end'>
                    <InputGroupButton size='icon-xs' className='ml-auto mr-1' onClick={() => setShowPW(!showPW)}>
                      {showPW ? <Eye size={18} /> : <EyeClosed size={18} />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            </CardContent>
            <CardFooter className='bg-muted/60 py-6'>
              {/* buttons are pill shaped by default now, just add the gradient so it uses both brand colors */}
              <Button
                className='w-full bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                type='submit'>
                Login
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default Login