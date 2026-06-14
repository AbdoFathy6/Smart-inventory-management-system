import { useState, useRef, useEffect } from "react";
import { Container, Card, Form, Button, Alert, Spinner, Badge } from "react-bootstrap";
import { lookupProductBySku } from "../services/api";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

const statusColor = { active: "success", low_stock: "warning", out_of_stock: "danger", discontinued: "secondary" };

export default function Scan() {
  const [sku, setSku] = useState("");
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraStarted, setCameraStarted] = useState(false);
  const scannerRef = useRef(null);
  const startedRef = useRef(false);

  const fetchBarcodeProduct = async (barcode) => {
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      const data = await res.json();
      if (data.status === 1) return data.product.product_name || null;
    } catch {}
    return null;
  };

  const doLookup = async (code) => {
    setLoading(true);
    setError("");
    setProduct(null);
    setSku(code);
    try {
      const res = await lookupProductBySku(code);
      if (res.data.success) setProduct(res.data.data.product);
      else {
        const isBarcode = /^\d{8,13}$/.test(code.replace(/\s/g, ""));
        if (isBarcode) {
          const name = await fetchBarcodeProduct(code);
          if (name) setError(`Product not found in database. Found online as: "${name}"`);
          else setError(`Product not found for SKU: ${code}`);
        } else {
          setError(`Product not found for SKU: ${code}`);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || `Product not found for SKU: ${code}`;
      const isBarcode = /^\d{8,13}$/.test(code.replace(/\s/g, ""));
      if (isBarcode) {
        const name = await fetchBarcodeProduct(code);
        if (name) setError(`Product not found in database. Found online as: "${name}"`);
        else setError(msg);
      } else {
        setError(msg);
      }
    }
    setLoading(false);
  };

  const startScanner = () => {
    setScanning(true);
    setError("");
  };

  useEffect(() => {
    if (!scanning) return;
    const readerId = "qr-reader";
    const html5QrCode = new Html5Qrcode(readerId);
    scannerRef.current = html5QrCode;

    html5QrCode.start(
      { facingMode: "environment" },
      { fps: 5 },
      (decodedText) => {
        startedRef.current = false;
        setCameraStarted(false);
        setScanning(false);
        try { html5QrCode.stop(); } catch {}
        doLookup(decodedText);
      },
      () => {}
    ).then(() => {
      startedRef.current = true;
      setCameraStarted(true);
    }).catch(() => {
      setError("Camera access denied or not available");
      setScanning(false);
    });

    return () => {
      if (startedRef.current) {
        startedRef.current = false;
        try { html5QrCode.stop(); } catch {}
      }
    };
  }, [scanning]);

  const stopScanner = () => {
    if (startedRef.current && scannerRef.current) {
      try { scannerRef.current.stop(); } catch {}
    }
    startedRef.current = false;
    scannerRef.current = null;
    setCameraStarted(false);
    setScanning(false);
  };

  const search = async () => {
    const s = sku.trim();
    if (!s) { setError("Enter a SKU"); return; }
    doLookup(s);
  };

  return (
    <Container className="py-4" style={{ maxWidth: 600 }}>
      <h2 className="mb-4 fw-bold">QR Code Scanner</h2>

      <Card className="shadow-sm mb-3">
        <Card.Body className="text-center">
          {!scanning ? (
            <>
              <div style={{ fontSize: "3rem" }}>📷</div>
              <p className="text-muted mt-2">Click to open camera and scan a QR code</p>
              <Button variant="primary" onClick={startScanner}>Open Camera</Button>
            </>
          ) : (
            <>
              <div id="qr-reader" style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}></div>
              {cameraStarted && (
                <Button variant="danger" className="mt-3" onClick={stopScanner}>Stop Camera</Button>
              )}
              {!cameraStarted && (
                <div className="text-center py-3">
                  <Spinner animation="border" />
                  <p className="mt-2 text-muted">Starting camera...</p>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-3">
        <Card.Body>
          <h5>Manual SKU Lookup</h5>
          <p className="text-muted small">Try: SKU-001 through SKU-015</p>
          <div className="d-flex gap-2">
            <Form.Control value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Enter SKU" onKeyDown={(e) => e.key === "Enter" && search()} />
            <Button onClick={search} disabled={loading}>{loading ? <Spinner size="sm" /> : "Search"}</Button>
          </div>
        </Card.Body>
      </Card>

      {loading && (
        <div className="text-center py-4">
          <Spinner animation="border" />
          <p className="mt-2 text-muted">Searching for product...</p>
        </div>
      )}

      {error && !loading && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}

      {product && !loading && (
        <Card className="shadow-sm">
          <Card.Body>
            <h4 className="mb-3">{product.name}</h4>
            <hr />
            <div className="mb-2"><strong>SKU:</strong> {product.sku}</div>
            <div className="mb-2"><strong>Price:</strong> ${Number(product.price).toFixed(2)}</div>
            <div className="mb-2"><strong>Stock:</strong> {product.stock}</div>
            <div className="mb-2"><strong>Category:</strong> {product.category}</div>
            <div className="mb-2"><strong>Supplier:</strong> {product.supplier?.name || "N/A"}</div>
            <div><strong>Status:</strong> <Badge bg={statusColor[product.status] || "secondary"}>{product.status?.replace("_", " ")}</Badge></div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}
