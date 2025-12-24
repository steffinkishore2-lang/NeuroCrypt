'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { User as UserIcon, MapPin } from 'lucide-react';
import { useRef, useState } from 'react';

const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: 'Name must be at least 2 characters.',
  }),
  email: z.string().email({
    message: 'Please enter a valid email address.',
  }),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const defaultValues: Partial<ProfileFormValues> = {
  name: 'Alex Doe',
  email: 'alex.doe@gmail.com',
  phone: '',
  address: '',
};

export default function ProfileForm() {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues,
    mode: 'onChange',
  });
  
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar-1');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(userAvatar?.imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onSubmit(data: ProfileFormValues) {
    toast({
      title: 'Profile Updated',
      description: 'Your profile information has been updated successfully.',
    });
  }

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFetchLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, you would use a geocoding service to convert lat/lng to an address.
          // For this demo, we'll use a mock address.
          const mockAddress = "1600 Amphitheatre Parkway, Mountain View, CA";
          form.setValue('address', mockAddress);
          toast({
            title: 'Location Fetched',
            description: 'Address has been filled in.',
          });
        },
        (error) => {
          console.error("Error getting location: ", error);
          toast({
            variant: "destructive",
            title: 'Location Error',
            description: 'Could not fetch your location. Please check your browser permissions.',
          });
        }
      );
    } else {
       toast({
        variant: "destructive",
        title: 'Unsupported Browser',
        description: 'Your browser does not support geolocation.',
      });
    }
  };

  return (
    <Card>
        <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>This is how others will see you on the site.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormItem>
                  <FormLabel>Profile Photo</FormLabel>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={avatarPreview || undefined} alt="User Avatar" />
                      <AvatarFallback>
                        <UserIcon className="h-10 w-10 text-muted-foreground" />
                      </AvatarFallback>
                    </Avatar>
                    <Input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleAvatarChange}
                        className="hidden"
                        accept="image/png, image/jpeg, image/gif"
                    />
                    <Button type="button" variant="outline" onClick={handleButtonClick}>Add Profile Photo</Button>
                  </div>
                </FormItem>
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                        <Input placeholder="Your name" {...field} />
                    </FormControl>
                    <FormDescription>
                        This is the name that will be displayed on your profile and in
                        emails.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                        <Input placeholder="Your email" {...field} />
                    </FormControl>
                    <FormDescription>
                        You can manage verified email addresses in your email settings.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Your phone number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <div className="flex gap-2">
                        <FormControl>
                          <Input placeholder="Your address" {...field} />
                        </FormControl>
                        <Button type="button" variant="outline" onClick={handleFetchLocation}>
                          <MapPin className="mr-2 h-4 w-4" />
                          Fetch Location
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">Update profile</Button>
            </form>
            </Form>
        </CardContent>
    </Card>
  );
}
