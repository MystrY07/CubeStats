output "instance_id" {
  description = "EC2 instance ID"
  value       = aws_instance.server.id
}

output "public_ip" {
  description = "EC2 public IP address"
  value       = aws_instance.server.public_ip
}

output "application_url" {
  description = "CubeStats application URL"
  value       = "http://${aws_instance.server.public_ip}"
}