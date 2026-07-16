import { login } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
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
    <div className='w-full px-4 flex items-center justify-center min-h-screen'>
      <div className='w-full flex flex-col items-center'>
        <h1 className='font-rajdhani font-bold text-4xl md:text-5xl tracking-tight pb-5'>KR Creations POS</h1>
        <Card className='w-full max-w-sm pb-0'>
          <CardHeader>
            <CardTitle>Login</CardTitle>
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
                <InputGroup>
                  <InputGroupInput
                    id='password'
                    type={showPW ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)} />
                  <InputGroupAddon align='inline-end'>
                    <InputGroupButton size='icon-xs' className='ml-auto' onClick={() => setShowPW(!showPW)}>
                      {showPW ? <Eye size={18} /> : <EyeClosed size={18} />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            </CardContent>
            <CardFooter className='bg-muted py-6'>
              <Button className='w-full bg-blue-500' type='submit'>Login</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default Login