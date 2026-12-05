import { login } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import logoUrl from '@/assets/logo.svg'
import ModeToggle from '@/components/layout/ModeToggle'
import { Eye, EyeClosed } from 'lucide-react'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'
import { getErrorMessage } from '@/lib/errors'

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
      error: (err) => getErrorMessage(err, 'Invalid Credentials.')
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
    // plain muted page background - card itself stays the normal card color (white in light mode)
    <div className='relative min-h-screen w-full flex items-center justify-center bg-muted dark:bg-background'>
      {/* same toggle used in the header on the inner pages, just placed in the corner here since there's no header */}
      <div className='absolute top-4 right-4'>
        <ModeToggle />
      </div>

      <div className='w-full max-w-sm px-4'>
        {/* border is a bit stronger in dark mode so the card's edge actually stands out against the dark page,
            and the shadow is tinted emerald instead of the usual plain gray/black */}
        <Card className='w-full rounded-3xl border border-border dark:border-emerald-400/20 shadow-xl dark:shadow-emerald-400/10'>
          <CardHeader className='flex flex-col items-center text-center gap-1'>
            <img src={logoUrl} className='w-16 h-16 mb-3' alt='logo' />

            {/* brand name in a gradient, mixing our 2 main colors */}
            <CardTitle className='font-bold text-3xl tracking-tight bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent'>
              KR Creations POS
            </CardTitle>
            <p className='text-sm text-muted-foreground'>Point of sale for your design studio</p>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className='space-y-4'>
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
            <CardFooter className='mt-5'>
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