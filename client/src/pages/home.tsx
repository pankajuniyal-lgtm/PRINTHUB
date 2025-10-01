import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Home as HomeIcon, MapPin, Clock, Shield, Star, Upload, Minus, Plus, Phone, Send, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const towerData = {
  Paeonia: Array.from({ length: 9 }, (_, i) => `P${i + 1}`),
  Carnesia: Array.from({ length: 16 }, (_, i) => `C${i + 1}`)
};

const printingOptions = [
  {
    type: "Black & White Paper Print",
    price: 5,
    description: "High-quality monochrome printing on premium paper",
    features: ["Sharp text clarity", "Fast processing", "Eco-friendly"]
  },
  {
    type: "Color Paper Print",
    price: 10,
    description: "Vibrant color printing with accurate color reproduction",
    features: ["True-to-life colors", "Fade-resistant", "Professional quality"]
  },
  {
    type: "Premium High Resolution Glossy Paper Photo",
    price: 25,
    description: "Museum-quality photo prints on premium glossy paper",
    features: ["Ultra high resolution", "Glossy finish", "Long-lasting"]
  }
];

export default function Home() {
  const { toast } = useToast();
  const [apartmentComplex, setApartmentComplex] = useState("");
  const [selectedTower, setSelectedTower] = useState("");
  const [flatNumber, setFlatNumber] = useState("");
  const [selectedPrinting, setSelectedPrinting] = useState<{ type: string; price: number } | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const placeOrderMutation = useMutation({
    mutationFn: async () => {
      // Validate required fields
      if (!apartmentComplex) throw new Error("Please select an apartment complex");
      if (!selectedTower) throw new Error("Please select a tower");
      if (!flatNumber.trim()) throw new Error("Please enter your flat number");
      if (!selectedPrinting) throw new Error("Please select a printing option");
      if (uploadedFiles.length === 0) throw new Error("Please upload at least one file");
      if (!phoneNumber.trim() || phoneNumber.length !== 10) throw new Error("Please enter a valid 10-digit phone number");
      if (!paymentMethod) throw new Error("Please select a payment method");

      const formData = new FormData();
      formData.append("apartmentComplex", apartmentComplex);
      formData.append("tower", selectedTower);
      formData.append("flatNumber", flatNumber);
      formData.append("printingType", selectedPrinting.type);
      formData.append("pricePerPage", selectedPrinting.price.toString());
      formData.append("quantity", quantity.toString());
      formData.append("phoneNumber", phoneNumber);
      formData.append("paymentMethod", paymentMethod);
      formData.append("specialInstructions", specialInstructions);
      
      uploadedFiles.forEach(file => {
        formData.append("files", file);
      });

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to place order");
      }

      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Order Placed Successfully!",
        description: "Redirecting to WhatsApp...",
      });
      
      // Open WhatsApp with the message
      window.open(data.whatsappUrl, "_blank");
      
      // Reset form
      setApartmentComplex("");
      setSelectedTower("");
      setFlatNumber("");
      setSelectedPrinting(null);
      setUploadedFiles([]);
      setQuantity(1);
      setPhoneNumber("");
      setPaymentMethod("");
      setSpecialInstructions("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-full mb-6 shadow-lg">
            <FileText className="w-10 h-10 text-white" />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4" data-testid="text-app-title">PrintHub</h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Professional printing service for Prateek Grand City residents. Upload multiple documents and get accurate page-based pricing with doorstep delivery.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4 text-primary" />
              <span>Same-day delivery</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Shield className="w-4 h-4 text-primary" />
              <span>Secure & confidential</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>4.9/5 rating</span>
            </div>
          </div>
        </div>

        {/* Delivery Address Card */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <HomeIcon className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold text-foreground">Delivery Address</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                  <HomeIcon className="w-4 h-4 text-primary" />
                  Apartment Complex
                </label>
                <Select value={apartmentComplex} onValueChange={setApartmentComplex}>
                  <SelectTrigger data-testid="select-apartment">
                    <SelectValue placeholder="Select Complex" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paeonia">Prateek Grand City Paeonia</SelectItem>
                    <SelectItem value="Carnesia">Prateek Grand City Carnesia</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Flat Number
                </label>
                <Input
                  type="text"
                  placeholder="e.g., 101, A-502, etc."
                  value={flatNumber}
                  onChange={(e) => setFlatNumber(e.target.value)}
                  data-testid="input-flat-number"
                />
              </div>
            </div>

            {apartmentComplex && towerData[apartmentComplex as keyof typeof towerData] && (
              <div>
                <label className="text-sm font-medium text-foreground mb-3 block">
                  {apartmentComplex} Tower ({towerData[apartmentComplex as keyof typeof towerData][0]}-{towerData[apartmentComplex as keyof typeof towerData][towerData[apartmentComplex as keyof typeof towerData].length - 1]})
                </label>
                <div className="grid grid-cols-4 md:grid-cols-9 gap-3">
                  {towerData[apartmentComplex as keyof typeof towerData].map((tower) => (
                    <Button
                      key={tower}
                      variant="outline"
                      className={`tower-btn ${selectedTower === tower ? 'active' : ''}`}
                      onClick={() => setSelectedTower(tower)}
                      data-testid={`button-tower-${tower}`}
                    >
                      {tower}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Printing Options Card */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6 md:p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Choose Your Printing Option</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              {printingOptions.map((option) => (
                <div
                  key={option.type}
                  className={`pricing-card bg-background border-2 border-input rounded-xl p-6 cursor-pointer ${
                    selectedPrinting?.type === option.type ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedPrinting({ type: option.type, price: option.price })}
                  data-testid={`card-pricing-${option.price}`}
                >
                  <div className="text-center mb-4">
                    <div className="text-3xl font-bold text-primary mb-2">
                      ₹{option.price}<span className="text-lg font-normal text-muted-foreground">/page</span>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{option.type}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                  </div>
                  
                  <ul className="space-y-2">
                    {option.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        </div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* File Upload Section */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6 md:p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Upload Your Files</h2>
            
            <div
              {...getRootProps()}
              className={`file-upload-zone rounded-xl p-12 text-center bg-background cursor-pointer ${
                isDragActive ? 'drag-over' : ''
              }`}
              data-testid="zone-file-upload"
            >
              <input {...getInputProps()} />
              <div className="mb-4">
                <Upload className="w-12 h-12 text-primary mx-auto mb-4" />
              </div>
              
              <p className="text-foreground mb-4">
                Drag and drop your files here, or
              </p>
              
              <Button className="mb-4" data-testid="button-choose-files">
                Choose Files
              </Button>
              
              <p className="text-sm text-muted-foreground">
                PDF, DOC, TXT, JPG, PNG (Max 10MB each)
              </p>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-foreground mb-3">Selected Files:</h3>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-background rounded-lg" data-testid={`file-item-${index}`}>
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => removeFile(index)}
                        data-testid={`button-remove-file-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Details Form */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6 md:p-8">
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Quantity (Sets)</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-10 h-10"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    data-testid="button-decrease-quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 text-center"
                    min="1"
                    data-testid="input-quantity"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-10 h-10"
                    onClick={() => setQuantity(q => q + 1)}
                    data-testid="button-increase-quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                  <Phone className="w-4 h-4 text-primary" />
                  Phone Number
                </label>
                <Input
                  type="tel"
                  placeholder="10-digit number"
                  maxLength={10}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                  data-testid="input-phone"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Payment Method</label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger data-testid="select-payment">
                    <SelectValue placeholder="Select Payment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash on Delivery">Cash on Delivery</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Net Banking">Net Banking</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Special Instructions (Optional)</label>
              <Textarea
                rows={4}
                placeholder="Any special requirements or delivery instructions..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="resize-none"
                data-testid="textarea-instructions"
              />
            </div>
          </CardContent>
        </Card>

        {/* Place Order Button */}
        <Button
          className="whatsapp-btn w-full py-6 rounded-xl text-white font-semibold text-lg shadow-xl flex items-center justify-center gap-3"
          onClick={() => placeOrderMutation.mutate()}
          disabled={placeOrderMutation.isPending}
          data-testid="button-place-order"
        >
          <FaWhatsapp className="text-2xl" />
          {placeOrderMutation.isPending ? "Processing..." : "Place Order via WhatsApp"}
        </Button>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p className="mb-2">Questions? Contact us at <a href="mailto:support@printhub.com" className="text-primary hover:underline">support@printhub.com</a></p>
          <p>© 2025 PrintHub. Professional printing services for Prateek Grand City residents.</p>
        </div>

      </div>
    </div>
  );
}
